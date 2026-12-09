---
version: v3
name: Kertas Madu
description: >-
  Sistem desain Tangki Etam "Kertas Madu": krem studio hangat, tinta cokelat,
  satu aksen madu (#E89A1C) untuk CTA, tipografi Cormorant Garamond (judul)
  + Poppins (teks) + JetBrains Mono (angka/waktu). Tombol pill dengan lift
  lembut. Terinspirasi referensi hero produk "Honey Pour" (krem #F2E8D8,
  aksen madu, cokelat #5A3214, navigasi garis-bawah-melebar, judul
  slide-up dari kotak clipping). Logo resmi dipakai di header, intro,
  konsol petugas, dan favicon. Semua pasangan warna lulus WCAG 2.2 AA
  (diverifikasi dengan scripts/check_contrast.py, 17/17 pasangan).
colors:
  # ── Brand (madu) ──────────────────────────────────────
  primary: "#E89A1C"
  primary-hover: "#D98D12"
  primary-active: "#C07E0C"
  on-primary: "#3B2412"
  primary-strong: "#A8790A"
  primary-container: "#F9ECD7"
  on-primary-container: "#7A5A10"
  # ── Secondary (cokelat tua) ───────────────────────────
  secondary: "#5A3214"
  secondary-hover: "#4A2910"
  on-secondary: "#FBF2E2"
  # ── Tertiary (cokelat zaitun, info) ───────────────────
  tertiary: "#8A5A24"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#F4EAD6"
  on-tertiary-container: "#5A3A14"
  # ── Neutrals & surfaces (light) ───────────────────────
  neutral: "#F2E8D8"
  background: "#F2E8D8"
  on-background: "#3B2412"
  surface: "#FBF6EC"
  surface-container-low: "#F6EFE3"
  surface-container: "#EFE7D8"
  surface-container-high: "#E8DFCC"
  on-surface: "#3B2412"
  on-surface-variant: "#6B5646"
  on-surface-disabled: "#8D8271"
  outline: "#C3B5A0"
  outline-variant: "#E0D5C2"
  # ── Status (light) ────────────────────────────────────
  error: "#B3402A"
  error-container: "#F8E8DD"
  success: "#4A7C2F"
  success-container: "#EDF3E2"
  color-limited: "#8F5014"
  limited-bg: "#F9EFD8"
  # ── Dark theme (kayu pekat) ───────────────────────────
  dark-background: "#241A10"
  dark-surface: "#2C2115"
  dark-on-surface: "#F2E8D8"
  dark-on-surface-variant: "#CDBFA8"
  dark-primary: "#E89A1C"
  dark-primary-strong: "#F0CD64"
  dark-secondary: "#F2E8D8"
  dark-on-secondary: "#241A10"
  dark-color-limited: "#F0CD64"
typography:
  heading: Cormorant Garamond 500/600 — judul & angka statistik
  body: Poppins 400/500/600 — teks, tombol, label
  mono: JetBrains Mono 400/500 — kode SPBU, umur data, waktu
  display-lg: clamp(2.6rem, 7vw, 4.4rem) / lh 1.02 / ls -0.02em
  headline-lg: clamp(1.9rem, 4.5vw, 2.5rem)
  headline-md: clamp(1.45rem, 3vw, 1.75rem)
  body-md: 1rem / lh 1.6
  body-sm: 0.875rem
  caption: 0.75rem
shape:
  control: 6px
  card: 8px
  pill: 9999px (tombol & chip)
motion:
  ease: cubic-bezier(0.22, 0.8, 0.3, 1)
  hero-slide-up: 0.9s (clip-path, hormati prefers-reduced-motion)
  underline-grow: 240ms
  lift: translateY(-2px) + shadow-lift saat hover
logo:
  file: /public/logo-tangki-etam.png (PNG transparan, 890x429)
  favicon: /public/favicon-64.png, /public/favicon-32.png
  usage: header (brand__img, tinggi 40px), intro splash (56px),
    konsol petugas (sc__brand, 34px)
images:
  hero_bg: /public/img/hero-samarinda-{1440,960}.webp — foto jalan Samarinda
    sebagai latar hero; scrim gradasi (94/84/72% surface) menjaga kontras
    teks AA di tema terang & gelap. object-position 42% (fokus jalan).
  logo_samarinda: /public/img/logo-samarinda-240.png — logo Kota Samarinda
    (alpha flood-fill, 240px) di samping logo utama pada header; tinggi 30px,
    dipisah garis 1px; disembunyikan < 640px agar header tetap lega.
  featured: /public/img/pertamina-utama-{1000,640}.webp — visual SPBU
    Pertamina sebagai gambar utama seksi "Jaringan SPBU yang dipantau";
    grid 5/12 + teks 7/12 sehingga foto tidak mendominasi halaman.
    Rasio 4:3, max-height 280px di ponsel.
roles:
  staff: >-
    Petugas dapat memperbarui stok di SEMUA SPBU aktif (dilindungi PIN
    per SPBU, tanpa kuota pembaruan). Tidak ada jalur menambah,
    menghapus, mengubah data SPBU, atau mengganti PIN dari panel petugas.
  admin: >-
    Hak akses penuh: tambah SPBU (langsung terverifikasi), ubah data
    (nama/alamat/nomor/kecamatan/jam/koordinat), hapus permanen
    (berjenjang: riwayat + PIN ikut terhapus), verifikasi, aktif/
    nonaktif, ganti/reset PIN, dan perbarui stok tanpa PIN SPBU.

