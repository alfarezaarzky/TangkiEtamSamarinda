-- Hak akses penuh admin: ubah data SPBU & hapus SPBU.
-- admin_update_station: kolom NULL berarti "tidak diubah".
create or replace function public.admin_update_station(
  p_station_id uuid,
  p_name text,
  p_address text,
  p_code text,
  p_district text,
  p_operational_hours text,
  p_latitude double precision,
  p_longitude double precision
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;

  if p_name is not null then
    if length(p_name) < 3 or length(p_name) > 80 then raise exception 'NAME_INVALID'; end if;
    update public.stations set name = p_name where id = p_station_id;
  end if;

  if p_address is not null then
    if length(p_address) < 5 or length(p_address) > 160 then raise exception 'ADDRESS_INVALID'; end if;
    update public.stations set address = p_address where id = p_station_id;
  end if;

  if p_code is not null then
    update public.stations set code = nullif(p_code, '') where id = p_station_id;
  end if;

  if p_district is not null then
    update public.stations set district = nullif(p_district, '') where id = p_station_id;
  end if;

  if p_operational_hours is not null then
    update public.stations set operational_hours = nullif(p_operational_hours, '') where id = p_station_id;
  end if;

  if p_latitude is not null then
    update public.stations set latitude = p_latitude where id = p_station_id;
  end if;

  if p_longitude is not null then
    update public.stations set longitude = p_longitude where id = p_station_id;
  end if;
end $$;

-- Hak eksekusi: admin dapat memanggil admin_update_station.
revoke execute on function public.admin_update_station(uuid, text, text, text, text, text, double precision, double precision)
  from public, anon, authenticated;

grant execute on function public.admin_update_station(uuid, text, text, text, text, text, double precision, double precision)
  to authenticated;

-- Hapus SPBU (dengan data turunannya via ON DELETE CASCADE):
-- RLS policy delete khusus admin di tabel stations.
alter table public.stations enable row level security;

drop policy if exists "admin boleh menghapus stasiun" on public.stations;
create policy "admin boleh menghapus stasiun"
  on public.stations for delete
  to authenticated
  using (
    exists (
      select 1 from private.accounts a
      where a.id = auth.uid() and a.role = 'admin'
    )
  );
