# PRD Siaga BBM: Aplikasi Web dengan React dan Supabase

Versi 1.0 · 7 Desember 2026 · Status: draft siap dikembangkan

## 1. Ringkasan Produk

Siaga BBM adalah aplikasi web responsif (desktop dan mobile) untuk mengecek ketersediaan BBM di SPBU sebelum pengendara berangkat dan antre. Data diperbarui langsung oleh petugas SPBU yang memverifikasi diri dengan PIN, sehingga lebih bisa dipercaya daripada kabar dari grup chat atau mulut ke mulut.

Dokumen ini mengembangkan prototipe HTML satu file (data hanya tersimpan di localStorage per browser) menjadi aplikasi produksi: React di sisi klien dan Supabase (PostgreSQL, Row Level Security, fungsi RPC, Realtime) di sisi backend.

**Masalah.** Saat BBM langka atau antrean panjang, pengendara membuang waktu dan bahan bakar mendatangi SPBU yang ternyata kosong. Informasi yang beredar sering usang dan tidak jelas sumbernya.

**Solusi.** Satu halaman yang menunjukkan status tiap jenis BBM per SPBU (Tersedia, Terbatas, Kosong, Belum ada data), lengkap dengan umur data dan catatan petugas. Data yang lebih dari 3 jam diberi tanda “Perlu verifikasi ulang”.

**Jenis BBM:** Pertalite, Pertamax, Pertamax Turbo, Solar, Dexlite.

## 2. Tujuan, Non-Tujuan, dan Metrik

**Tujuan v1.0**

- Data stok dibagikan ke semua pengguna secara langsung, bukan per browser seperti prototipe.
- PIN petugas diverifikasi di server (database), bukan di browser.
- Nyaman dipakai di HP maupun desktop.
- Dapat dibangun dan dirilis oleh satu developer dengan bantuan AI (vibecoding) dalam kira-kira 3 sampai 4 minggu.

**Non-tujuan v1.0**

- Peta, rute, dan SPBU terdekat berbasis lokasi (v1.1 atau setelahnya).
- Harga BBM, antrean real-time, dan pembayaran.
- Aplikasi native iOS/Android dan notifikasi push.
- Integrasi data resmi Pertamina. Informasi di aplikasi berasal dari petugas, bukan data resmi perusahaan.

**Metrik keberhasilan** (target awal, perlu disepakati pemilik produk)

- Cakupan: minimal 70% SPBU di wilayah pilot punya data berumur kurang dari 3 jam pada jam operasional, 90 hari setelah rilis.
- Kesegaran: median umur data yang tampil di bawah 90 menit.
- Kinerja: LCP di bawah 2,5 detik pada jaringan 4G; JavaScript awal di bawah 250 KB terkompresi.
- Adopsi: minimal 1.000 pengunjung unik per minggu dan 30 SPBU dengan petugas aktif.
- Keandalan: 99,5% halaman publik dapat dibuka dalam sebulan.

## 3. Pengguna dan Persona

- **Pengendara (publik, tanpa login).** Contoh: Budi, 32 tahun, pengendara motor harian. Ingin tahu apakah Pertalite tersedia sebelum berangkat. Memakai HP Android dengan sinyal yang tidak selalu stabil dan butuh jawaban dalam hitungan detik.
- **Petugas SPBU.** Contoh: Sari, pengawas shift. Memperbarui stok dari HP di sela pekerjaan dan butuh menyelesaikan satu pembaruan dalam waktu kurang dari 30 detik.
- **Admin Siaga BBM.** Memverifikasi SPBU yang baru mendaftar, mereset PIN, dan menonaktifkan data palsu atau duplikat.

## 4. Use Case

Aktor: Pengendara, Petugas SPBU, Admin.

- UC-01 Mencari SPBU berdasarkan nama atau alamat (Pengendara)
- UC-02 Melihat status stok per jenis BBM beserta umur data dan catatan (Pengendara)
- UC-03 Melihat tanda “Perlu verifikasi ulang” untuk data lama (Pengendara)
- UC-04 Memilih SPBU di Panel Petugas (Petugas)
- UC-05 Mendaftarkan SPBU baru dan membuat PIN (Petugas)
- UC-06 Memverifikasi PIN (Petugas)
- UC-07 Memperbarui status stok dan catatan (Petugas)
- UC-08 Memverifikasi SPBU yang baru mendaftar (Admin)
- UC-09 Mereset PIN atau menonaktifkan SPBU (Admin)

Relasi: UC-07 meliputi (include) UC-06; UC-05 dilanjutkan ke UC-06; UC-03 memperluas (extend) UC-02 ketika data tertua melewati 3 jam.

## 5. Alur Program (User Flow)

**A. Pengendara (tanpa login)**

1. Membuka aplikasi. Tab Publik tampil dengan skeleton lalu daftar kartu SPBU.
2. Mengetik nama atau alamat di kolom pencarian. Daftar tersaring seketika; jika tidak ada hasil tampil pesan “Tidak ditemukan”.
3. Membaca status tiap BBM beserta umur datanya.
4. Jika data tertua lebih dari 3 jam, kartu menampilkan “Perlu verifikasi ulang” dan pengendara disarankan mengonfirmasi ke SPBU.
5. Kartu berubah sendiri saat petugas menyimpan pembaruan (Realtime).

**B. Petugas memperbarui stok**

1. Membuka Panel Petugas dan mencari SPBU.
2. Memilih SPBU. Jika belum terdaftar, lanjut ke alur C.
3. Memasukkan PIN 4 digit. Klien memanggil verify\_station\_pin.
   - PIN benar: lanjut ke layar edit.
   - PIN salah: pesan “PIN salah, sisa X percobaan”.
   - Lima kali salah: SPBU terkunci 15 menit dan UI menampilkan waktu buka kunci.
4. Mengisi nama petugas (wajib), memilih status tiap BBM, dan menulis catatan (opsional).
5. Menekan Simpan. Klien memanggil update\_stock. Validasi: nama wajib dan minimal satu BBM berstatus. Jika berhasil muncul banner “Tersimpan” dan data publik ikut berubah.
6. “Ganti SPBU” menghapus PIN dari memori sesi.

**C. Pendaftaran SPBU baru**

1. Di Panel Petugas memilih “+ SPBU saya belum terdaftar”.
2. Mengisi nama, alamat, nomor SPBU (opsional), dan PIN 4 digit. Klien memanggil register\_station.
3. SPBU dibuat berstatus pending dengan lima BBM “Belum ada data”, lalu pengguna langsung masuk ke alur B langkah 3.
4. Di tab Publik kartu tampil dengan lencana “Menunggu verifikasi admin” sampai admin menyetujuinya.

**D. Admin**

1. Meninjau SPBU berstatus pending (v1: Supabase Studio; v1.1: dashboard admin).
2. Mengubahnya menjadi verified, atau menonaktifkannya bila palsu atau duplikat.
3. Mereset PIN atas permintaan petugas.

## 6. Kebutuhan Fungsional

Prioritas memakai MoSCoW: Must (wajib v1.0), Should (sangat disarankan v1.0), Could (opsional).

**Modul Publik**

- FR-P1 (Must) Halaman utama menampilkan kartu SPBU: nama, nomor SPBU, alamat, lima jenis BBM dengan status dan umur data, serta catatan petugas bila ada.
- FR-P2 (Must) Pencarian nama atau alamat berjalan di sisi klien dan tidak membedakan huruf besar atau kecil. Untuk lebih dari 500 SPBU pencarian dipindah ke server.
- FR-P3 (Must) Empat status ditampilkan dengan warna, teks, dan legenda: Tersedia, Terbatas, Kosong, Belum ada data.
- FR-P4 (Must) Umur data tampil relatif (“20 menit lalu”) dan menyegarkan diri tiap 60 detik.
- FR-P5 (Must) Tanda “Perlu verifikasi ulang” muncul bila pembaruan tertua pada sebuah SPBU lebih dari 3 jam. Ambang 3 jam disimpan sebagai konstanta konfigurasi.
- FR-P6 (Must) SPBU yang belum disetujui admin menampilkan lencana “Menunggu verifikasi admin”.
- FR-P7 (Must) Tersedia keadaan memuat (skeleton), kosong, galat, dan offline.
- FR-P8 (Should) Pembaruan Realtime: kartu berubah tanpa memuat ulang halaman.
- FR-P9 (Should) Halaman detail /spbu/:id yang bisa dibagikan lewat WhatsApp.
- FR-P10 (Could) Filter “hanya yang tersedia” per jenis BBM dan urutan berdasarkan data terbaru.

**Modul Petugas**

- FR-S1 (Must) Daftar SPBU dengan kolom pencarian nama.
- FR-S2 (Must) Form pendaftaran SPBU baru: nama dan alamat wajib, nomor SPBU opsional, PIN 4 digit wajib. SPBU baru berstatus pending dan semua BBM “Belum ada data”.
- FR-S3 (Must) PIN diverifikasi lewat RPC verify\_station\_pin. Lima kali salah mengunci SPBU selama 15 menit dan UI menampilkan sisa percobaan atau waktu buka kunci.
- FR-S4 (Must) Form pembaruan: nama petugas (wajib), pilihan status untuk lima jenis BBM, catatan maksimal 200 karakter. Simpan memanggil update\_stock secara atomik.
- FR-S5 (Must) Simpan ditolak bila tidak ada satu pun BBM yang berstatus. Jenis BBM tanpa status tetap “Belum ada data”.
- FR-S6 (Must) PIN hanya disimpan di memori sesi tab. Menutup tab atau menekan “Ganti SPBU” menghapusnya.
- FR-S7 (Should) Tombol cepat “Tandai semua tersedia” agar satu pembaruan selesai di bawah 30 detik.
- FR-S8 (Could) Ganti PIN oleh petugas yang sudah terverifikasi.

**Modul Admin**

- FR-A1 (Must) Admin dapat memverifikasi, menonaktifkan, dan mereset PIN SPBU lewat Supabase Studio memakai SQL pada bagian 13.
- FR-A2 (Should, v1.1) Dashboard admin dengan Supabase Auth dan peran admin.

**Global**

- FR-G1 (Must) Seluruh teks berbahasa Indonesia; waktu mengikuti zona waktu perangkat.
- FR-G2 (Must) Responsif sesuai bagian 9.
- FR-G3 (Should, v1.1) PWA yang bisa dipasang ke layar utama.

**Kriteria penerimaan utama**

- Diberikan PIN benar, ketika petugas menyimpan pembaruan, maka tab Publik di perangkat lain menampilkan status baru dalam 5 detik (Realtime) atau setelah muat ulang.
- Diberikan PIN salah lima kali, ketika petugas mencoba lagi dalam 15 menit, maka sistem menolak dan menampilkan waktu buka kunci.
- Diberikan pengguna anonim, ketika ia mencoba menulis langsung ke tabel public atau membaca tabel private lewat Data API, maka permintaan ditolak.
- Diberikan SPBU dengan pembaruan tertua lebih dari 3 jam, maka kartu menampilkan “Perlu verifikasi ulang”.
- Diberikan layar selebar 360 px, maka tidak ada scroll horizontal dan semua tombol nyaman disentuh.

## 7. Kebutuhan Non-Fungsional

- **Kinerja.** LCP di bawah 2,5 detik pada 4G. JavaScript awal di bawah 250 KB terkompresi dengan code-splitting untuk rute petugas. Daftar SPBU diambil dalam satu request memakai embedded select.
- **Skalabilitas.** v1 menargetkan hingga 500 SPBU aktif dan 5.000 pengunjung per hari. Di atas itu tambahkan paginasi, pencarian server-side, dan indeks.
- **Keandalan.** Halaman publik tetap terbaca dari cache TanStack Query saat sinyal putus, disertai banner offline.
- **Aksesibilitas.** WCAG 2.2 AA: navigasi keyboard, label pada semua input, aria-live untuk hasil simpan, dan status tidak hanya dibedakan lewat warna.
- **Kompatibilitas.** Dua versi terbaru Chrome, Safari, Firefox, dan Edge; browser Android 9 ke atas dan iOS 15 ke atas.
- **Observabilitas.** Log Supabase untuk API dan database; pelacakan galat front-end (misalnya Sentry) dan analitik yang ramah privasi (misalnya Plausible atau Umami) bersifat opsional.
- **Privasi.** Tidak ada akun atau pelacakan pengendara; lokasi pengguna tidak disimpan di v1; nama petugas hanya ada di log privat.
- **Keamanan.** Lihat bagian 12.

## 8. Arsitektur dan Tech Stack

Alur data: Browser (React SPA) → supabase-js → Supabase. Pembacaan memakai Data API (PostgREST) yang dibatasi RLS. Penulisan hanya lewat fungsi RPC. Perubahan data dikirim ke browser lewat Realtime.

**Prinsip**

- Klien hanya memegang publishable key (sb\_publishable\_...). Secret key (sb\_secret\_...) tidak pernah masuk kode front-end.
- Semua penulisan lewat RPC; anon tidak punya akses insert, update, atau delete langsung.
- Tabel sensitif (hash PIN dan log pembaruan) berada di schema private yang tidak diekspos ke Data API.
- Logika PIN, penguncian, dan validasi berada di database sehingga tidak bisa dilewati dari browser.

**Stack**

- React lewat template Vite react-ts, dengan TypeScript. Vite membutuhkan Node.js 20.19+ atau 22.12+.
- React Router untuk rute /, /spbu/:id, dan /petugas.
- TanStack Query untuk pengambilan data, cache, dan refetch.
- @supabase/supabase-js untuk Data API, RPC, dan Realtime.
- CSS biasa dengan design tokens (variabel CSS) yang dibawa dari prototipe. Tailwind tidak dipakai di v1 agar tampilan prototipe tetap konsisten.
- Pengujian: Vitest dan Testing Library; Playwright untuk end-to-end (opsional).
- Supabase CLI untuk migrasi dan pembuatan tipe TypeScript.
- Hosting: Vercel, Netlify, atau Cloudflare Pages dengan aturan SPA fallback ke index.html.

**Catatan kunci API.** Supabase menyatakan kunci lama anon dan service\_role akan dihentikan pada akhir 2026 dan menyarankan publishable key serta secret key. Proyek ini memakai publishable key sejak awal.

## 9. Desain UI/UX

**Design tokens** (dibawa dari prototipe)

- Warna: navy #0B2E33, latar #F2F5F4, teks #101A1C, hijau #1F8A4C (Tersedia), kuning #B5790A (Terbatas), merah #C13C26 (Kosong), abu #7C8A8C (Belum ada data), aksen strip peringatan #F0B429 dan #181C1F.
- Font: Barlow Condensed untuk judul, Inter untuk teks, IBM Plex Mono untuk nomor SPBU dan waktu.
- Kontras teks dan latar diperiksa dengan alat cek kontras saat implementasi (target WCAG AA, 4,5:1).

**Layar**

- S1 Publik: pencarian, legenda, grid kartu SPBU (rute /).
- S2 Detail SPBU yang bisa dibagikan (rute /spbu/:id).
- S3 Petugas, pilih SPBU (rute /petugas).
- S4 Petugas, daftarkan SPBU baru.
- S5 Petugas, masukkan PIN.
- S6 Petugas, edit stok.
- S7 Halaman tidak ditemukan.

**Perilaku responsif**

- Mobile (sampai 640 px): satu kolom; tab Publik dan Panel Petugas pindah ke bar bawah dengan safe-area; tombol status melebar penuh; input 16 px agar iOS tidak melakukan zoom.
- Tablet (641 sampai 1024 px): dua kolom.
- Desktop (di atas 1024 px): tiga kolom, lebar maksimum konten 1080 px, tab di header.

**Komponen:** Header, TabBar, SearchInput, Legend, StationCard, FuelRow, StatusPill, StaleBadge, VerificationBadge, StatusSelector, PinInput, Banner, Skeleton, EmptyState.

**Aksesibilitas UI:** StatusSelector memakai role radiogroup; status selalu disertai teks, bukan hanya warna; target sentuh minimal 44 px; fokus keyboard terlihat; hasil simpan diumumkan lewat aria-live.

## 10. Model Data (Supabase / PostgreSQL)

Dua schema: public (dibaca publik lewat RLS) dan private (tidak diekspos ke Data API).

- **public.fuel\_types**: key (PK), label, sort\_order. Lima baris tetap.
- **public.stations**: id (uuid PK), name, address, code (opsional), verification\_status (pending atau verified), is\_active, note\_text (maksimal 200 karakter), note\_at, created\_at.
- **public.fuel\_stocks**: PK gabungan (station\_id, fuel\_type); status (tersedia, terbatas, kosong, unknown); updated\_at.
- **private.station\_pins**: station\_id (PK), pin\_hash (bcrypt), failed\_attempts, locked\_until.
- **private.stock\_updates**: log audit setiap penyimpanan (station\_id, staff\_name, note, changes jsonb, created\_at). Nama petugas hanya ada di log privat ini sehingga tidak bocor lewat API publik.

Ringkasan RLS: anon dan authenticated hanya boleh SELECT. stations hanya memperlihatkan baris dengan is\_active = true, dan fuel\_stocks hanya untuk SPBU aktif. Tidak ada policy insert, update, atau delete.

## 11. Kontrak API

**Baca daftar SPBU** (satu request, RLS otomatis menyaring SPBU nonaktif):

```ts
const { data, error } = await supabase
  .from('stations')
  .select('id,name,code,address,verification_status,note_text,note_at,fuel_stocks(fuel_type,status,updated_at)')
  .order('name')
```

**Fungsi RPC** (satu-satunya jalur tulis):

- register\_station(p\_name, p\_address, p\_code, p\_pin) mengembalikan uuid SPBU baru. Gagal bila PIN bukan 4 digit atau melanggar batas panjang.
- verify\_station\_pin(p\_station\_id, p\_pin) mengembalikan jsonb: { ok: true }, atau { ok: false, error: PIN\_INVALID | PIN\_LOCKED | STATION\_NOT\_FOUND, attempts\_left, locked\_until }.
- update\_stock(p\_station\_id, p\_pin, p\_staff\_name, p\_note, p\_items) dengan p\_items berbentuk \[{ fuel\_type, status }\]. Mengembalikan { ok: true, updated: n } atau objek galat PIN yang sama seperti di atas.

```ts
const { data } = await supabase.rpc('verify_station_pin', { p_station_id: id, p_pin: pin })
if (!data.ok) { /* tampilkan data.error dan data.attempts_left */ }
```

Kegagalan PIN dikembalikan sebagai nilai, bukan exception. Alasannya: exception membatalkan seluruh transaksi, termasuk penambahan hitungan percobaan gagal, sehingga penguncian tidak akan pernah aktif.

**Realtime:** langganan perubahan pada fuel\_stocks dan stations; setiap event memanggil invalidateQueries pada kunci stations.

## 12. Keamanan dan Privasi

- **Tebak PIN (brute force).** PIN disimpan sebagai hash bcrypt dan SPBU terkunci 15 menit setelah 5 kali salah. Risiko sisa: pihak jahil sengaja mengunci SPBU orang lain. Mitigasi v1.1: batas laju per IP di edge dan tombol buka kunci oleh admin.
- **Pendaftaran SPBU palsu atau spam.** SPBU baru berstatus pending dengan lencana publik, dan admin memverifikasinya. v1.1: CAPTCHA (misalnya Cloudflare Turnstile) lewat Edge Function.
- **Data menyesatkan dari pemegang PIN.** Setiap penyimpanan tercatat di log privat, data lama otomatis diberi tanda, dan admin dapat menonaktifkan SPBU. v1.1: akun per petugas lewat Supabase Auth.
- **PIN disadap.** HTTPS wajib. PIN hanya ada di memori sesi; tidak ditulis ke localStorage, URL, atau log.
- **Kebocoran kunci.** Klien hanya memakai publishable key. Variabel berawalan VITE\_ ikut terkirim ke browser, jadi secret key tidak boleh diberi awalan itu. File .env.local masuk .gitignore.
- **Tabel atau fungsi terbuka tanpa sengaja.** Fungsi baru di schema public secara bawaan dapat dipanggil semua role, jadi migrasi mencabut hak execute lalu memberi grant eksplisit hanya untuk tiga RPC. Tabel sensitif ada di schema private, dan RLS aktif di semua tabel.
- **XSS.** React meng-escape keluaran. Dilarang memakai dangerouslySetInnerHTML; catatan petugas diperlakukan sebagai teks biasa.
- **PIN 4 digit lemah.** Diterima untuk v1 demi kemudahan petugas, dengan kompensasi penguncian dan verifikasi admin. Jalur peningkatan: Supabase Auth di v1.1.
- **Privasi.** Tidak ada akun pengendara, tidak ada penyimpanan lokasi, dan nama petugas tidak pernah dikirim ke klien publik.

## 13. Skema SQL (Migrasi Awal)

Simpan sebagai supabase/migrations/\<timestamp>\_init.sql lalu jalankan dengan supabase db push.

```sql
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
```

**SQL admin** (jalankan di SQL Editor Supabase; ganti nilai contoh):

```sql
-- verifikasi SPBU
update public.stations set verification_status = 'verified' where id = '<uuid-spbu>';
-- nonaktifkan SPBU palsu atau duplikat
update public.stations set is_active = false where id = '<uuid-spbu>';
-- reset PIN dan buka kunci
update private.station_pins
  set pin_hash = extensions.crypt('4821', extensions.gen_salt('bf')),
      failed_attempts = 0, locked_until = null
  where station_id = '<uuid-spbu>';
```

Data contoh dari prototipe (empat SPBU, PIN demo 1111) ditaruh di supabase/seed.sql dengan memanggil register\_station lalu menandainya verified. Seed hanya untuk lingkungan lokal atau pengembangan, jangan dijalankan di produksi.

## 14. Struktur Proyek dan Environment

```
siaga-bbm/
  supabase/
    config.toml
    migrations/
    seed.sql
  src/
    app/            router.tsx, providers.tsx
    components/     Header, TabBar, StationCard, FuelRow, StatusPill, StatusSelector, PinInput
    features/
      public-board/ BoardPage.tsx, StationDetailPage.tsx, useStations.ts
      staff/        StationPicker.tsx, RegisterStation.tsx, PinGate.tsx, StockEditor.tsx
    lib/            supabase.ts, time.ts, constants.ts
    styles/         tokens.css, global.css
    types/          database.ts (hasil generate)
    main.tsx
  .env.example
  .env.local        (tidak di-commit)
```

Isi .env.local:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

src/lib/supabase.ts:

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)
```

## 15. Setup dan CLI

```bash
node -v   # harus 20.19+ atau 22.12+

npm create vite@latest siaga-bbm -- --template react-ts
cd siaga-bbm
npm install

npm install @supabase/supabase-js react-router-dom @tanstack/react-query
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom   # opsional untuk tes

npm install -D supabase
npx supabase init
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase migration new init     # tempel SQL bagian 13 ke file yang dibuat
npx supabase db push
npx supabase gen types typescript --linked > src/types/database.ts

npm run dev      # http://localhost:5173
```

Pakai --template react bila lebih suka JavaScript. Kunci publishable diambil dari Dashboard Supabase di Settings, API Keys.

**Deploy:** hubungkan repo GitHub ke Vercel, Netlify, atau Cloudflare Pages; isi dua variabel VITE\_ di pengaturan environment; tambahkan aturan agar semua rute diarahkan ke /index.html (Netlify: file public/\_redirects berisi baris `/*  /index.html  200`).

## 16. Rencana Rilis dan Pengujian

- **M0 Persiapan (1 sampai 2 hari):** akun Supabase, repo Git, scaffold Vite, env, migrasi awal, seed.
- **M1 Publik (3 sampai 4 hari):** design tokens, header dan tab, daftar kartu, pencarian, status, tanda verifikasi ulang, keadaan memuat, kosong, dan galat.
- **M2 Petugas (4 sampai 5 hari):** pilih SPBU, daftar SPBU baru, PIN gate, editor stok, integrasi tiga RPC, penanganan kunci PIN.
- **M3 Realtime dan poles (2 sampai 3 hari):** langganan Realtime, rute /spbu/:id, aksesibilitas, QA responsif.
- **M4 Pengujian dan rilis (2 sampai 3 hari):** tes unit dan e2e, daftar periksa keamanan, deploy, domain.
- **M5 v1.1:** PWA, dashboard admin dengan Supabase Auth, batas laju dan CAPTCHA, SPBU terdekat berbasis lokasi.

**Pengujian**

- Unit: fungsi waktu relatif dan logika data lama (3 jam).
- Komponen: StatusSelector, PinInput, StationCard.
- End-to-end: alur UC-01 (cari dan baca) dan UC-05 sampai UC-07 (daftar, PIN, simpan).
- Keamanan: anon tidak bisa membaca private.station\_pins, anon tidak bisa insert langsung ke public.stations, PIN salah lima kali mengunci SPBU, dan update\_stock dengan PIN salah tidak mengubah data.
- Kinerja dan aksesibilitas: skor Lighthouse minimal 90; uji manual di layar 360 px dan 1440 px.

## 17. Risiko, Asumsi, dan Pertanyaan Terbuka

**Risiko**

- Data tidak diperbarui karena petugas tidak disiplin. Mitigasi: tanda data lama, pembaruan cepat kurang dari 30 detik, pelatihan singkat.
- Penyalahgunaan PIN atau pendaftaran palsu. Mitigasi: lihat bagian 12.
- Pengguna mengira data adalah informasi resmi. Mitigasi: disclaimer jelas di footer dan halaman petugas.
- Perubahan kebijakan kunci API Supabase. Mitigasi: memakai publishable key sejak awal.

**Asumsi**

- Satu SPBU dipegang satu PIN yang dibagi ke petugas shift.
- Jumlah SPBU di wilayah pilot di bawah 500.
- Paket gratis atau terendah Supabase cukup untuk fase pilot.

**Pertanyaan terbuka**

- Di wilayah mana pilot dijalankan, dan siapa admin yang memverifikasi SPBU baru?
- Berapa lama target waktu verifikasi admin?
- Apakah perlu impor daftar SPBU dari sumber resmi agar pendaftaran mandiri minim?
- Berapa lama log pembaruan disimpan?
- Apakah perlu syarat penggunaan dan kebijakan privasi sebelum rilis publik?

## 18. Prompt Vibecoding per Milestone

Pakai Claude Code, GitHub Copilot Chat, atau Cursor di VS Code. Tempel PRD ini sebagai konteks awal, lalu kerjakan satu prompt per sesi dan commit setiap langkah berhasil.

- **Konteks:** “Baca PRD Siaga BBM berikut. Kita memakai React, TypeScript, Vite, React Router, TanStack Query, dan Supabase. Jangan mengubah SQL di bagian 13 tanpa bertanya.”
- **M0:** “Buat src/lib/supabase.ts dan .env.example sesuai bagian 14, lalu buat styles/tokens.css dari design tokens bagian 9.”
- **M1:** “Buat BoardPage dengan hook useStations (TanStack Query) yang memakai query bagian 11, komponen StationCard, FuelRow, StatusPill, pencarian, legenda, dan keadaan memuat, kosong, galat.”
- **M2:** “Buat fitur staff: StationPicker, RegisterStation, PinGate, dan StockEditor. Panggil RPC sesuai bagian 11, simpan PIN hanya di state memori, dan tampilkan sisa percobaan atau waktu buka kunci.”
- **M3:** “Tambahkan langganan Realtime pada stations dan fuel\_stocks yang memanggil invalidateQueries, lalu buat rute /spbu/:id yang bisa dibagikan.”
- **M4:** “Tulis tes Vitest untuk fungsi waktu dan logika data lama, lalu tes Playwright untuk alur cari dan alur petugas menyimpan stok.”
- **Jika error:** “Ini pesan error dari Console: \<tempel>. Jelaskan penyebabnya dan perbaiki dengan perubahan sekecil mungkin.”
