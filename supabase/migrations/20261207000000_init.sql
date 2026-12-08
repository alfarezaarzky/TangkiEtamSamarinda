-- Siaga BBM — migrasi awal (sesuai PRD bagian 13)
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create table public.fuel_types (
  key text primary key,
  label text not null,
  sort_order int not null
);
insert into public.fuel_types (key, label, sort_order) values
  ('pertalite', 'Pertalite', 1),
  ('pertamax', 'Pertamax', 2),
  ('pertamax_turbo', 'Pertamax Turbo', 3),
  ('solar', 'Solar', 4),
  ('dexlite', 'Dexlite', 5);

create table public.stations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  address text not null check (char_length(address) between 3 and 160),
  code text check (code is null or char_length(code) <= 20),
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified')),
  is_active boolean not null default true,
  note_text text check (note_text is null or char_length(note_text) <= 200),
  note_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.fuel_stocks (
  station_id uuid not null references public.stations (id) on delete cascade,
  fuel_type text not null references public.fuel_types (key),
  status text not null default 'unknown'
    check (status in ('tersedia', 'terbatas', 'kosong', 'unknown')),
  updated_at timestamptz,
  primary key (station_id, fuel_type)
);

create table private.station_pins (
  station_id uuid primary key references public.stations (id) on delete cascade,
  pin_hash text not null,
  failed_attempts int not null default 0,
  locked_until timestamptz
);

create table private.stock_updates (
  id bigint generated always as identity primary key,
  station_id uuid not null references public.stations (id) on delete cascade,
  staff_name text not null,
  note text,
  changes jsonb not null,
  created_at timestamptz not null default now()
);

-- RLS dan grant tabel
alter table public.fuel_types enable row level security;
alter table public.stations enable row level security;
alter table public.fuel_stocks enable row level security;
alter table private.station_pins enable row level security;
alter table private.stock_updates enable row level security;

create policy read_fuel_types on public.fuel_types
  for select to anon, authenticated using (true);
create policy read_active_stations on public.stations
  for select to anon, authenticated using (is_active);
create policy read_active_stocks on public.fuel_stocks
  for select to anon, authenticated
  using (exists (select 1 from public.stations s where s.id = station_id and s.is_active));

revoke all on public.fuel_types, public.stations, public.fuel_stocks from anon, authenticated;
grant select on public.fuel_types, public.stations, public.fuel_stocks to anon, authenticated;

-- Pemeriksa PIN (internal, tidak diekspos)
create or replace function private.check_pin(p_station_id uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r private.station_pins%rowtype; n int;
begin
  select * into r from private.station_pins where station_id = p_station_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'STATION_NOT_FOUND');
  end if;
  if r.locked_until is not null and r.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'PIN_LOCKED', 'locked_until', r.locked_until);
  end if;
  if r.locked_until is not null then r.failed_attempts := 0; end if;
  if r.pin_hash = extensions.crypt(p_pin, r.pin_hash) then
    update private.station_pins set failed_attempts = 0, locked_until = null
      where station_id = p_station_id;
    return jsonb_build_object('ok', true);
  end if;
  n := r.failed_attempts + 1;
  update private.station_pins
    set failed_attempts = n,
        locked_until = case when n >= 5 then now() + interval '15 minutes' end
    where station_id = p_station_id;
  return jsonb_build_object('ok', false,
    'error', case when n >= 5 then 'PIN_LOCKED' else 'PIN_INVALID' end,
    'attempts_left', greatest(5 - n, 0));
end $$;

-- RPC publik
create or replace function public.register_station(
  p_name text, p_address text, p_code text, p_pin text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'PIN_FORMAT'; end if;
  insert into public.stations (name, address, code)
    values (btrim(p_name), btrim(p_address), nullif(btrim(coalesce(p_code, '')), ''))
    returning id into v_id;
  insert into private.station_pins (station_id, pin_hash)
    values (v_id, extensions.crypt(p_pin, extensions.gen_salt('bf')));
  insert into public.fuel_stocks (station_id, fuel_type)
    select v_id, key from public.fuel_types;
  return v_id;
end $$;

create or replace function public.verify_station_pin(p_station_id uuid, p_pin text)
returns jsonb language sql security definer set search_path = '' as $$
  select private.check_pin(p_station_id, p_pin);
$$;

create or replace function public.update_stock(
  p_station_id uuid, p_pin text, p_staff_name text, p_note text, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v jsonb; it jsonb; n int := 0; c int;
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
  update public.stations
    set note_text = nullif(btrim(coalesce(p_note, '')), ''), note_at = now()
    where id = p_station_id;
  insert into private.stock_updates (station_id, staff_name, note, changes)
    values (p_station_id, btrim(p_staff_name), p_note, p_items);
  return jsonb_build_object('ok', true, 'updated', n);
end $$;

-- Hak eksekusi: cabut dari semua, beri hanya ke tiga RPC publik
revoke execute on function
  private.check_pin(uuid, text),
  public.register_station(text, text, text, text),
  public.verify_station_pin(uuid, text),
  public.update_stock(uuid, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function
  public.register_station(text, text, text, text),
  public.verify_station_pin(uuid, text),
  public.update_stock(uuid, text, text, text, jsonb)
  to anon, authenticated;

-- Realtime
alter publication supabase_realtime add table public.stations, public.fuel_stocks;
