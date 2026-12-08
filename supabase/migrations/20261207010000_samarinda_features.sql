-- Siaga BBM — fitur lanjutan & metadata lokasi SPBU Samarinda
alter table public.stations
  add column if not exists district text check (district is null or char_length(district) <= 60),
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists operational_hours text check (operational_hours is null or char_length(operational_hours) <= 40),
  add column if not exists queue_level text not null default 'unknown'
    check (queue_level in ('lancar', 'sedang', 'padat', 'unknown'));

alter table private.stock_updates
  add column if not exists queue_level text not null default 'unknown'
    check (queue_level in ('lancar', 'sedang', 'padat', 'unknown'));

-- Perbarui register_station dengan parameter opsional (backward-compatible)
create or replace function public.register_station(
  p_name text,
  p_address text,
  p_code text,
  p_pin text,
  p_district text default null,
  p_operational_hours text default null,
  p_latitude double precision default null,
  p_longitude double precision default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'PIN_FORMAT'; end if;
  insert into public.stations (
    name, address, code, district, operational_hours, latitude, longitude
  )
  values (
    btrim(p_name),
    btrim(p_address),
    nullif(btrim(coalesce(p_code, '')), ''),
    nullif(btrim(coalesce(p_district, '')), ''),
    nullif(btrim(coalesce(p_operational_hours, '')), ''),
    p_latitude,
    p_longitude
  )
  returning id into v_id;

  insert into private.station_pins (station_id, pin_hash)
    values (v_id, extensions.crypt(p_pin, extensions.gen_salt('bf')));

  insert into public.fuel_stocks (station_id, fuel_type)
    select v_id, key from public.fuel_types;

  return v_id;
end $$;

-- Perbarui update_stock dengan p_queue_level opsional
create or replace function public.update_stock(
  p_station_id uuid,
  p_pin text,
  p_staff_name text,
  p_note text,
  p_items jsonb,
  p_queue_level text default 'unknown'
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v jsonb;
  it jsonb;
  n int := 0;
  c int;
  v_queue text;
begin
  if btrim(coalesce(p_staff_name, '')) = '' then raise exception 'STAFF_NAME_REQUIRED'; end if;
  v := private.check_pin(p_station_id, p_pin);
  if not (v ->> 'ok')::boolean then return v; end if;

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

-- Ganti PIN oleh petugas terverifikasi (PRD FR-S8)
create or replace function public.change_station_pin(
  p_station_id uuid,
  p_current_pin text,
  p_new_pin text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v jsonb;
begin
  if p_new_pin is null or p_new_pin !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'error', 'PIN_FORMAT');
  end if;
  v := private.check_pin(p_station_id, p_current_pin);
  if not (v ->> 'ok')::boolean then return v; end if;

  update private.station_pins
    set pin_hash = extensions.crypt(p_new_pin, extensions.gen_salt('bf')),
        failed_attempts = 0,
        locked_until = null
    where station_id = p_station_id;

  return jsonb_build_object('ok', true);
end $$;

-- Riwayat pembaruan publik anonim (tidak menyertakan nama petugas demi privasi)
create or replace function public.get_station_public_history(
  p_station_id uuid,
  p_limit int default 8
)
returns table (
  id text,
  station_id uuid,
  note text,
  queue_level text,
  changes jsonb,
  created_at timestamptz
)
language sql security definer set search_path = '' as $$
  select
    u.id::text,
    u.station_id,
    u.note,
    u.queue_level,
    u.changes,
    u.created_at
  from private.stock_updates u
  join public.stations s on s.id = u.station_id
  where u.station_id = p_station_id
    and s.is_active = true
  order by u.created_at desc
  limit greatest(1, least(coalesce(p_limit, 8), 25));
$$;

-- Helper peran admin (melalui app_metadata.role = 'admin' di JWT Supabase Auth)
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.admin_list_stations()
returns table (
  id uuid,
  name text,
  code text,
  address text,
  district text,
  latitude double precision,
  longitude double precision,
  operational_hours text,
  queue_level text,
  verification_status text,
  is_active boolean,
  note_text text,
  note_at timestamptz,
  created_at timestamptz,
  failed_attempts int,
  locked_until timestamptz,
  fuel_stocks jsonb
)
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  return query
  select
    s.id,
    s.name,
    s.code,
    s.address,
    s.district,
    s.latitude,
    s.longitude,
    s.operational_hours,
    s.queue_level,
    s.verification_status,
    s.is_active,
    s.note_text,
    s.note_at,
    s.created_at,
    coalesce(p.failed_attempts, 0),
    p.locked_until,
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'fuel_type', fs.fuel_type,
            'status', fs.status,
            'updated_at', fs.updated_at
          ) order by ft.sort_order
        )
        from public.fuel_stocks fs
        join public.fuel_types ft on ft.key = fs.fuel_type
        where fs.station_id = s.id
      ),
      '[]'::jsonb
    )
  from public.stations s
  left join private.station_pins p on p.station_id = s.id
  order by s.name;
end $$;

create or replace function public.admin_set_verification(p_station_id uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('pending', 'verified') then raise exception 'INVALID_STATUS'; end if;
  update public.stations set verification_status = p_status where id = p_station_id;
end $$;

create or replace function public.admin_set_active(p_station_id uuid, p_is_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  update public.stations set is_active = p_is_active where id = p_station_id;
end $$;

create or replace function public.admin_reset_pin(p_station_id uuid, p_new_pin text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_new_pin is null or p_new_pin !~ '^[0-9]{4}$' then raise exception 'PIN_FORMAT'; end if;
  update private.station_pins
    set pin_hash = extensions.crypt(p_new_pin, extensions.gen_salt('bf')),
        failed_attempts = 0,
        locked_until = null
    where station_id = p_station_id;
end $$;

create or replace function public.admin_unlock_pin(p_station_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  update private.station_pins set failed_attempts = 0, locked_until = null where station_id = p_station_id;
end $$;

-- Hak eksekusi eksplisit
revoke execute on function
  private.is_admin(),
  public.register_station(text, text, text, text, text, text, double precision, double precision),
  public.update_stock(uuid, text, text, text, jsonb, text),
  public.change_station_pin(uuid, text, text),
  public.get_station_public_history(uuid, int),
  public.admin_list_stations(),
  public.admin_set_verification(uuid, text),
  public.admin_set_active(uuid, boolean),
  public.admin_reset_pin(uuid, text),
  public.admin_unlock_pin(uuid)
  from public, anon, authenticated;

grant execute on function
  public.register_station(text, text, text, text, text, text, double precision, double precision),
  public.update_stock(uuid, text, text, text, jsonb, text),
  public.change_station_pin(uuid, text, text),
  public.get_station_public_history(uuid, int)
  to anon, authenticated;

grant execute on function
  public.admin_list_stations(),
  public.admin_set_verification(uuid, text),
  public.admin_set_active(uuid, boolean),
  public.admin_reset_pin(uuid, text),
  public.admin_unlock_pin(uuid)
  to authenticated;
