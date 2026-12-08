export const FUEL_TYPES = [
  { key: 'pertalite', label: 'Pertalite', sortOrder: 1 },
  { key: 'pertamax', label: 'Pertamax', sortOrder: 2 },
  { key: 'pertamax_turbo', label: 'Pertamax Turbo', sortOrder: 3 },
  { key: 'solar', label: 'Solar', sortOrder: 4 },
  { key: 'dexlite', label: 'Dexlite', sortOrder: 5 },
] as const

export type FuelType = (typeof FUEL_TYPES)[number]['key']

export const FUEL_TYPE_KEYS = FUEL_TYPES.map((fuel) => fuel.key) as FuelType[]

export function fuelLabel(key: string): string {
  return FUEL_TYPES.find((fuel) => fuel.key === key)?.label ?? key
}

export const FUEL_STATUSES = ['tersedia', 'terbatas', 'kosong', 'unknown'] as const

export type FuelStatus = (typeof FUEL_STATUSES)[number]

export const SELECTABLE_STATUSES = ['tersedia', 'terbatas', 'kosong'] as const

export type SelectableStatus = (typeof SELECTABLE_STATUSES)[number]

export const STATUS_LABELS: Record<FuelStatus, string> = {
  tersedia: 'Tersedia',
  terbatas: 'Terbatas',
  kosong: 'Kosong',
  unknown: 'Belum ada data',
}

export const QUEUE_LEVELS = ['lancar', 'sedang', 'padat', 'unknown'] as const

export type QueueLevel = (typeof QUEUE_LEVELS)[number]

export const SELECTABLE_QUEUE_LEVELS = ['lancar', 'sedang', 'padat'] as const

export type SelectableQueueLevel = (typeof SELECTABLE_QUEUE_LEVELS)[number]

export const QUEUE_LABELS: Record<QueueLevel, string> = {
  lancar: 'Antrean Lancar',
  sedang: 'Antrean Sedang',
  padat: 'Antrean Padat',
  unknown: 'Info antrean belum ada',
}

export const SAMARINDA_DISTRICTS = [
  'Samarinda Kota',
  'Samarinda Ulu',
  'Samarinda Utara',
  'Samarinda Ilir',
  'Sungai Kunjang',
  'Sungai Pinang',
  'Sambutan',
  'Samarinda Seberang',
  'Loa Janan Ilir',
  'Palaran',
] as const

export const OPERATIONAL_HOURS_OPTIONS = [
  '24 Jam',
  '06.00 – 22.00 WITA',
  '05.30 – 23.00 WITA',
] as const

export const QUICK_NOTE_PRESETS = [
  'Antrean lancar ±5 menit.',
  'Antrean cukup padat, harap bersabar.',
  'Pengiriman tangki BBM baru saja masuk.',
  'Jalur khusus roda 2 di sisi kiri.',
  'Pembayaran QRIS/MyPertamina normal.',
] as const

export type VerificationStatus = 'pending' | 'verified'

/** Ambang data dianggap perlu verifikasi ulang (PRD FR-P5). */
export const STALE_THRESHOLD_MS = 3 * 60 * 60 * 1000

/** Jumlah percobaan PIN yang diizinkan sebelum terkunci (PRD FR-S3). */
export const MAX_PIN_ATTEMPTS = 5

/** Durasi penguncian setelah percobaan PIN habis (PRD FR-S3). */
export const PIN_LOCK_MS = 15 * 60 * 1000

export const NOTE_MAX_LENGTH = 200

export const STATION_NAME_MIN_LENGTH = 3
export const STATION_NAME_MAX_LENGTH = 80
export const STATION_ADDRESS_MIN_LENGTH = 3
export const STATION_ADDRESS_MAX_LENGTH = 160
export const STATION_CODE_MAX_LENGTH = 20

export const PIN_PATTERN = /^[0-9]{4}$/

export const MOCK_STORAGE_KEY = 'siaga-bbm:mock-data:v2'
export const FAVORITES_STORAGE_KEY = 'siaga-bbm:favorites:v1'
export const MOCK_CHANNEL_NAME = 'siaga-bbm:realtime'
export const MOCK_DEMO_PIN = '1111'

export const LOCALE = 'id-ID'
