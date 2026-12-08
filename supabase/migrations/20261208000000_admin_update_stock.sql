-- Pembaruan stok oleh admin: tanpa PIN SPBU, hak akses penuh.
-- Hanya akun dengan app_metadata.role = 'admin' yang boleh menjalankan.

create or replace function public.admin_update_stock(
  p_station_id uuid,
  p_staff_name text,
  p_note text,
  p_items jsonb,
  p_queue_level text default 'unknown'
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  it jsonb;
  n int := 0;
  c int;
  v_queue text;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN';
  end if;
  if btrim(coalesce(p_staff_name, '')) = '' then raise exception 'STAFF_NAME_REQUIRED'; end if;

  for it in select value from jsonb_array_elements(p_items) loop
    update public.fuel_stocks set status = it ->> 'status', updated_at = now()
      where station_id = p_station_id and fuel_type = it ->> 'fuel_type'
        and (it ->> 'status') in ('tersedia', 'terbatas', 'kosong');
    get diagnostics c = row_count;
    n := n + c;
  end loop;

  if n = 0 then raise exception 'NO_ITEMS'; end if;

  v_queue := case
    when p_queue_level in ('lancar', 'sedang', 'padat', 'unknown') then p_queue_level
    else 'unknown'
  end;

  update public.stations
    set note_text = nullif(btrim(coalesce(p_note, '')), ''),
        note_at = now(),
        queue_level = v_queue
    where id = p_station_id;

  insert into private.stock_updates (station_id, staff_name, note, queue_level, changes)
    values (p_station_id, btrim(p_staff_name), p_note, v_queue, p_items);

  return jsonb_build_object('ok', true, 'updated', n);
end $$;

revoke execute on function
  public.admin_update_stock(uuid, text, text, jsonb, text)
  from public, anon;
grant execute on function
  public.admin_update_stock(uuid, text, text, jsonb, text)
  to authenticated;
