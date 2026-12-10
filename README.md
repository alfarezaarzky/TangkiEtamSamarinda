# Tangki Etam

Aplikasi web untuk mengecek ketersediaan BBM (Pertalite, Pertamax, Pertamax Turbo, Solar, Dexlite) di SPBU sebelum berangkat. Data diperbarui oleh petugas SPBU yang masuk dengan akun lalu memverifikasi diri dengan PIN.

Dokumen kebutuhan lengkap ada di [`PRD.md`](./PRD.md).

## Desain

Halaman depan memakai hero **aero** ala konsol game (referensi "Aero Drift"): latar gradien yang berganti tema mengikuti 11 SPBU, nama kecamatan raksasa, heksagon, rel thumbnail, tombol bundar **X / Y / B**, roda mouse/gestos untuk berpindah SPBU, parallax, dan foto SPBU Pertamina sebagai gambar utama. Sisa aplikasi (papan, detail, konsol) memakai sistem desain **Emberline** di [`DESIGN.md`](./DESIGN.md): kanvas netral hangat, Inter, satu aksen Ember Orange (#FF5C16), tema terang/gelap (tombol bulan/matahari). Foto utama SPBU berasal dari unggahan pengguna; catatan ada di [`public/img/CREDITS.md`](./public/img/CREDITS.md).

Aturan kualitas UI dari repo [anti-slop](https://github.com/miqdadbadjuber/anti-slop)
dipakai sebagai filter desain (tanpa pola AI generik, kontras WCAG AA, semua
kontrol berfungsi, tampilan ponsel ditata khusus). Berkas aturannya disalin ke
folder [`.antislop/`](./.antislop) agar ikut dibawa proyek.

## Login dan hak akses

| Panel | Cara masuk | Hak akses |
| --- | --- | --- |
| Publik `/` | tanpa login | lihat papan, detail SPBU, peta, favorit, rencana |
| Petugas `/petugas` | akun petugas (email + kata sandi) lalu PIN SPBU | perbarui stok, antrean, dan catatan SPBU yang ditugaskan. Tidak bisa mengunggah foto, mengganti PIN, atau menambah SPBU. |
| Admin `/admin` | akun admin (email + kata sandi) | akses penuh: perbarui stok semua SPBU tanpa PIN, kelola foto SPBU, tambah SPBU baru, verifikasi, aktif/nonaktif, reset PIN, buka kunci. |

Akun demo (mode lokal tanpa Supabase):

- Admin: `admin@tangkietam.id` / `admin123`
- Petugas (SPBU 61.751.01 & 64.751.16): `petugas@tangkietam.id` / `petugas123`
- PIN semua SPBU demo: `1111`

Pada Supabase, login memakai akun Supabase Auth; peran diambil dari
`app_metadata.role` (`admin` / `staff`) dan daftar SPBU petugas dari
`app_metadata.station_ids` (lihat `supabase/migrations/20261208000000_admin_update_stock.sql`
untuk RPC admin).

## Tech stack

- React 19 + TypeScript + Vite
- React Router
- TanStack Query
- Supabase (`@supabase/supabase-js`) untuk produksi
- Vitest + Testing Library untuk pengujian
- CSS biasa dengan design tokens (tanpa Tailwind)

## Mode demo (tanpa Supabase)

Bila `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` belum diisi, aplikasi otomatis memakai **mock backend**:

- Data disimpan di `localStorage` browser.
- Realtime disimulasikan antar-tab memakai `BroadcastChannel`.
- Terdapat 11 SPBU Pertamina di Kota Samarinda (61.751.xx & 64.751.xx; SPBU Jl. D.I. Panjaitan dihapus dari data). **PIN demo: `1111`**.
- Logika login/peran, PIN, penguncian 5x gagal / 15 menit, dan panel admin demo berjalan di mock. Ganti PIN hanya lewat admin.
- Foto yang diunggah admin hanya tersimpan di perangkat pada mode demo; penyimpanan publik lintas perangkat memerlukan Supabase.

## Menjalankan

Prasyarat: **Node.js 22.13 atau lebih baru** (disarankan 22 LTS dari <https://nodejs.org>). Cek dengan `node -v`.

Buka folder proyek (yang berisi `package.json`) di VS Code, buka terminal (`` Ctrl+` ``), lalu:

```bash
npm install
npm run dev        # browser terbuka otomatis di http://localhost:5173
```

Biarkan terminal tetap terbuka selama memakai aplikasi. Hentikan server dengan `Ctrl+C`.

> Jangan membuka `index.html` dengan klik dua kali atau Live Server. Aplikasi ini perlu dijalankan lewat Vite, jika tidak halaman akan kosong. Lihat bagian [Pemecahan masalah](#pemecahan-masalah).

Script lain:

```bash
npm run build      # typecheck + build produksi
npm run lint       # ESLint
npm run test       # Vitest (watch)
npm run test:run   # Vitest sekali jalan
```

## Beralih ke Supabase

1. Buat project di [Supabase](https://supabase.com), lalu ambil **publishable key** di Settings → API Keys.
2. Salin `.env.example` menjadi `.env.local` dan isi nilainya.
3. Terapkan migrasi dan seed (butuh Supabase CLI):

   ```bash
   npx supabase login
   npx supabase link --project-ref <PROJECT_REF>
   npx supabase db push
   npx supabase gen types typescript --linked > src/types/database.ts
   ```

4. Jalankan `npm run dev`. Kredensial terdeteksi otomatis dan backend Supabase dipakai.

Migrasi awal ada di `supabase/migrations/20261207000000_init.sql` (sesuai PRD bagian 13) dan data contoh di `supabase/seed.sql` (khusus lokal/pengembangan).
Migrasi `20261210000000_station_photos.sql` menyiapkan bucket publik `station-photos`; foto dapat dibaca publik, sedangkan unggah dan hapus dibatasi untuk akun admin.

### Tugas admin

Untuk sementara admin memakai SQL Editor Supabase:

```sql
-- verifikasi SPBU
update public.stations set verification_status = 'verified' where id = '<uuid-spbu>';
-- nonaktifkan SPBU palsu/duplikat
update public.stations set is_active = false where id = '<uuid-spbu>';
-- reset PIN dan buka kunci
update private.station_pins
  set pin_hash = extensions.crypt('4821', extensions.gen_salt('bf')),
      failed_attempts = 0, locked_until = null
  where station_id = '<uuid-spbu>';
```

## Rute

- `/` — daftar SPBU publik Samarinda (pencarian, filter kecamatan & BBM, GPS terdekat, favorit, peta vektor, realtime)
- `/spbu/:id` — detail SPBU yang bisa dibagikan (rute Google Maps, riwayat pembaruan)
- `/petugas` — panel petugas (login akun petugas, pilih SPBU, PIN, edit stok & antrean)
- `/admin` — panel admin (login admin: perbarui stok semua SPBU, tambah SPBU baru, verifikasi, aktif/nonaktif, buka kunci & reset PIN)

## Struktur singkat

```
src/
  app/            providers, router, layout
  components/     komponen UI bersama
  features/
    public-board/ halaman publik + detail
    staff/        alur panel petugas
    not-found/
  hooks/          useNow, useOnlineStatus, useRealtime
  lib/
    backend/      antarmuka Backend + mock & Supabase
    constants.ts  jenis BBM, ambang 3 jam, batas PIN
    time.ts       umur data relatif & logika stale
    validation.ts
  styles/         tokens.css, global.css
supabase/         config, migrasi, seed
```

## Pemecahan masalah

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| Halaman putih kosong saat `index.html` diklik dua kali / Live Server | Berkas modul (`/src/main.tsx`, `/assets/...`) diblokir browser pada alamat `file://` | Jalankan `npm run dev` dan buka `http://localhost:5173` |
| `npm error ... Could not read package.json` | Terminal berada di folder yang salah (sering terjadi bila zip diekstrak berlapis `siaga-bbm/siaga-bbm`) | Buka folder yang langsung berisi `package.json` (`File > Open Folder`), atau `cd` ke sana |
| `npm.ps1 cannot be loaded because running scripts is disabled` (Windows PowerShell) | Kebijakan eksekusi skrip PowerShell | Jalankan sekali: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, atau pakai terminal **Command Prompt** / **Git Bash** |
| Galat saat `npm run dev`/`npm test`, mis. `SyntaxError`, `Cannot find native binding`, atau pesan engine | Versi Node terlalu lama, atau `node_modules` disalin dari komputer/OS lain | Pasang Node 22+, hapus folder `node_modules`, lalu `npm install` ulang |
| `Port 5173 is already in use` | Server dev lain masih berjalan | Tutup terminal lama, atau Vite akan memakai port berikutnya (lihat alamat di terminal) |
| Halaman `/petugas` atau `/spbu/...` 404 setelah di-refresh di hosting statis | Hosting belum mengarahkan semua rute ke `index.html` | Tambahkan aturan SPA fallback di hosting. `npm run dev` dan `npm run preview` sudah menanganinya |

Jangan menyalin `node_modules` antar komputer; selalu jalankan `npm install` di komputer tujuan.

## Catatan

- PIN hanya disimpan di memori sesi tab; tidak ditulis ke `localStorage`, URL, atau log.
- Klien hanya memakai publishable key. Secret key tidak boleh masuk bundel browser.
- Data stok diisi petugas dan bukan informasi resmi Pertamina.
