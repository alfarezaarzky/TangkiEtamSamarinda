import type { InfoSlide } from '../components/InfoSwiper'

/** Info umum seputar BBM & SPBU, bukan panduan teknis pemakaian aplikasi. */
export const PUBLIC_INFO_SLIDES: InfoSlide[] = [
  {
    eyebrow: 'Jenis BBM',
    title: 'Kenali bahan bakar di SPBU',
    body: 'Pertalite, Pertamax, Pertamax Turbo, Biosolar, dan Dexlite punya kebutuhan mesin yang berbeda.',
    points: ['Pertalite RON 90', 'Pertamax RON 92', 'Dexlite untuk diesel'],
    tone: 'sand',
  },
  {
    eyebrow: 'Status stok',
    title: 'Arti warna status BBM',
    body: 'Hijau berarti tersedia, kuning terbatas, dan merah kosong. Status diisi petugas di lokasi.',
    tone: 'forest',
  },
  {
    eyebrow: 'Stok & antrean',
    title: 'Mengapa stok bisa habis',
    body: 'Jadwal pengiriman, lonjakan pembeli, dan cuaca memengaruhi ketersediaan di tiap SPBU.',
    tone: 'terracotta',
  },
  {
    eyebrow: 'Samarinda',
    title: 'SPBU di sepanjang Sungai Mahakam',
    body: 'Dari Limau Ulu hingga Sungai Kunjang, SPBU tersebar di jalur utama kota.',
    tone: 'teal',
  },
  {
    eyebrow: 'Keselamatan',
    title: 'SPBU adalah area rawan api',
    body: 'Matikan mesin saat mengisi, jangan merokok, dan hindari menyalakan ponsel di dekat nozzle.',
    tone: 'forest',
  },
  {
    eyebrow: 'Waktu',
    title: 'Tidak semua SPBU buka 24 jam',
    body: 'SPBU di jalur utama umumnya buka 24 jam, sedangkan SPBU dalam kota bisa tutup malam.',
    tone: 'plum',
  },
]

export const PUBLIC_TIPS_SLIDES: InfoSlide[] = [
  {
    eyebrow: 'Etika antre',
    title: 'Gunakan jalur resmi',
    body: 'Antre rapi dan jangan menyalip lewat bahu jalan. Keselamatan semua pengendara lebih utama.',
    tone: 'forest',
  },
  {
    eyebrow: 'Keselamatan',
    title: 'Matikan mesin saat antre',
    body: 'Mematikan mesin menghemat BBM dan mengurangi asap di area SPBU.',
    tone: 'teal',
  },
  {
    eyebrow: 'Pembayaran',
    title: 'Siapkan pembayaran',
    body: 'Siapkan uang tunai atau aplikasi pembayaran agar transaksi berjalan cepat.',
    tone: 'plum',
  },
]

export const STAFF_INFO_SLIDES: InfoSlide[] = [
  {
    eyebrow: 'Keselamatan',
    title: 'Utamakan keselamatan area',
    body: 'Pastikan mesin kendaraan mati, tidak ada sumber api, dan area nozzle tetap bersih.',
    points: ['Tanpa rokok', 'Mesin mati', 'Area bersih'],
    tone: 'forest',
  },
  {
    eyebrow: 'Pelayanan',
    title: 'Layani dengan jelas dan ramah',
    body: 'Sapa pelanggan, konfirmasi jenis BBM, dan jelaskan bila stok sedang terbatas.',
    tone: 'teal',
  },
  {
    eyebrow: 'Ketertiban',
    title: 'Jaga arus antrean tetap lancar',
    body: 'Arahkan kendaraan ke jalur yang tepat dan bantu pelanggan yang ragu.',
    tone: 'sand',
  },
  {
    eyebrow: 'Cuaca',
    title: 'Waspadai hujan di Samarinda',
    body: 'Permukaan licin dan antrean lebih padat saat hujan. Tetap tenang dan utamakan keselamatan.',
    tone: 'plum',
  },
]

export const STAFF_LOGIN_SLIDES: InfoSlide[] = [
  {
    eyebrow: 'Keselamatan',
    title: 'Selamat datang di area SPBU',
    body: 'Keselamatan pengendara dan petugas selalu menjadi prioritas utama.',
    tone: 'forest',
  },
  {
    eyebrow: 'Pelayanan',
    title: 'Layanan cepat, warga terbantu',
    body: 'Informasi yang akurat membuat perjalanan warga Samarinda lebih tenang.',
    tone: 'teal',
  },
]

export const ADMIN_INFO_SLIDES: InfoSlide[] = [
  {
    eyebrow: 'Data SPBU',
    title: 'Data yang konsisten membantu warga',
    body: 'Nama, alamat, dan kecamatan yang seragam memudahkan pencarian SPBU.',
    tone: 'sand',
  },
  {
    eyebrow: 'Verifikasi',
    title: 'SPBU baru perlu ditinjau',
    body: 'Pastikan SPBU benar-benar beroperasi sebelum informasi ditampilkan ke publik.',
    tone: 'teal',
  },
  {
    eyebrow: 'Status',
    title: 'Kenali status verifikasi',
    body: 'Menunggu verifikasi, terverifikasi, dan nonaktif menunjukkan kesiapan data SPBU.',
    tone: 'plum',
  },
  {
    eyebrow: 'Akurasi',
    title: 'Data akurat, perjalanan tenang',
    body: 'Pembaruan yang rapi membantu pengendara memilih SPBU tanpa menebak.',
    tone: 'forest',
  },
]
