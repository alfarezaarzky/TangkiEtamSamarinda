---
version: v4
name: Putih Oranye Nila
description: >-
  Sistem desain Tangki Etam memakai putih (#FFFFFF) sebagai dasar, oranye
  (#EF5F18) untuk aksi, dan nila (#261A66) untuk teks serta elemen utama.
  Turunan palet dipakai untuk hover, permukaan, dan pembatas. Warna status
  ketersediaan tetap semantik agar tersedia, terbatas, dan kosong mudah
  dibedakan. Tipografi Cormorant Garamond (judul) + Poppins (teks) +
  JetBrains Mono (angka/waktu) dipertahankan.
colors:
  # ── Brand ──────────────────────────────────────────────
  primary: "#EF5F18"
  primary-hover: "#D44D0B"
  primary-active: "#B83E05"
  on-primary: "#FFFFFF"
  primary-strong: "#B83E05"
  primary-container: "#FFF2EB"
  on-primary-container: "#B83E05"
  secondary: "#261A66"
  secondary-hover: "#161233"
  on-secondary: "#FFFFFF"
  tertiary: "#595478"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EEEBF8"
  on-tertiary-container: "#261A66"
  # ── Neutrals & surfaces (light) ───────────────────────
  neutral: "#FFFFFF"
  background: "#FFFFFF"
  on-background: "#161233"
  surface: "#FFFFFF"
  surface-container-low: "#F7F7FA"
  surface-container: "#F7F7FA"
  surface-container-high: "#F7F7FA"
  on-surface: "#161233"
  on-surface-variant: "#595478"
  outline: "#E4E3EE"
  outline-variant: "#E4E3EE"
  # ── Status (light) ────────────────────────────────────
  error: "#B3402A"
  error-container: "#F8E8DD"
  success: "#4A7C2F"
  success-container: "#EDF3E2"
  color-limited: "#8F5014"
  limited-bg: "#F9EFD8"
visual:
  color-scheme: "light only"
  primary-surface: "#FFFFFF"
  primary-surface-target: "80% of viewport"
  secondary-surface: "#F7F7FA"
  divider: "#E4E3EE"
  divider-style: "1px hairline"
  body-text: "#161233"
  muted-text: "#595478"
  accent-usage: "#EF5F18 for primary CTAs, active states, and key highlights only"
  structural-usage: "#261A66 for headings, navigation, footer, and secondary actions"
  restrictions:
    - "no orange-to-indigo gradients"
    - "no neon or colored drop shadows"
    - "no glassmorphism or backdrop blur"
    - "use only neutral shadow 0 2px 8px rgba(22, 18, 51, 0.06)"
layout:
  station-cards: "3 columns desktop, 2 columns tablet, 1 column mobile"
  emphasis: "bold brand, section, and station headings for contrast"
typography:
  heading: Cormorant Garamond 500/600 — judul & angka statistik
  body: Poppins 400/500/600 — teks, tombol, label
  mono: JetBrains Mono 400/500 — kode SPBU, umur data, waktu
  display-lg: clamp(2.6rem, 7vw, 4.4rem) / lh 1.02 / ls -0.02em
  hero-brand: clamp(2rem, 4vw, 3.2rem) / weight 700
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
  scroll-reveal: 560ms (IntersectionObserver, stagger 55ms, hormati prefers-reduced-motion)
  parallax: bentuk geometri solid, pergeseran maksimum 28px
  scroll-progress: indikator transform scaleX di atas viewport
  initial-loading: splash publik minimal 2.7s setelah data siap, batas tunggu 4.6s, tanpa tombol lewati
  ambient-decoration: garis kisi dan geometri solid ber-parallax di publik, petugas, dan admin
  interactive-details: focus/hover border, tilt pointer maksimum 1.6deg, tanpa glow
  underline-grow: 240ms
  lift: translateY(-2px) + shadow-lift saat hover
logo:
  file: /public/logo-tangki-etam.png (PNG transparan, 890x429)
  favicon: /public/favicon-64.png, /public/favicon-32.png
  usage: header (brand__img, tinggi 40px), splash publik awal (56px),
    konsol petugas (sc__brand, 34px)
images:
  hero_bg: /public/img/hero-samarinda-{1440,960}.webp — foto jalan Samarinda
    sebagai latar hero dengan scrim putih solid 78% dan kontras foto ditingkatkan.
    object-position 42% (fokus jalan).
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

