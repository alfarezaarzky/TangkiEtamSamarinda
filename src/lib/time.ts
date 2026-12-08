import { LOCALE, STALE_THRESHOLD_MS } from './constants'
import type { Station } from './backend/types'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * Format umur data relatif dalam bahasa Indonesia.
 * Mengembalikan "Belum ada data" untuk nilai kosong.
 */
export function relativeTimeId(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return 'Belum ada data'
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return 'Belum ada data'

  const diff = now - then
  if (diff <= 0) return 'baru saja'

  if (diff < MINUTE) return 'baru saja'
  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE)
    return `${minutes} menit lalu`
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR)
    return `${hours} jam lalu`
  }
  if (diff < 30 * DAY) {
    const days = Math.floor(diff / DAY)
    return `${days} hari lalu`
  }
  const months = Math.floor(diff / (30 * DAY))
  return `${months} bulan lalu`
}

export function formatDateTimeId(iso: string | null | undefined): string {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

/** Waktu pembaruan paling lama pada sebuah SPBU. */
export function getOldestUpdatedAt(station: Pick<Station, 'fuel_stocks'>): number | null {
  let oldest: number | null = null
  for (const stock of station.fuel_stocks) {
    if (!stock.updated_at) continue
    const value = new Date(stock.updated_at).getTime()
    if (Number.isNaN(value)) continue
    if (oldest === null || value < oldest) oldest = value
  }
  return oldest
}

/** Waktu pembaruan paling baru pada sebuah SPBU. */
export function getLatestUpdatedAt(station: Pick<Station, 'fuel_stocks'>): number | null {
  let latest: number | null = null
  for (const stock of station.fuel_stocks) {
    if (!stock.updated_at) continue
    const value = new Date(stock.updated_at).getTime()
    if (Number.isNaN(value)) continue
    if (latest === null || value > latest) latest = value
  }
  return latest
}

/**
 * Data perlu verifikasi ulang bila pembaruan tertua lebih dari ambang (3 jam),
 * atau bila SPBU belum pernah memiliki data sama sekali.
 */
export function isStationStale(
  station: Pick<Station, 'fuel_stocks'>,
  now: number = Date.now(),
  thresholdMs: number = STALE_THRESHOLD_MS,
): boolean {
  const oldest = getOldestUpdatedAt(station)
  if (oldest === null) return true
  return now - oldest > thresholdMs
}

/** Umur data tertua sebagai teks relatif, atau "Belum ada data". */
export function oldestAgeLabel(
  station: Pick<Station, 'fuel_stocks'>,
  now: number = Date.now(),
): string {
  const oldest = getOldestUpdatedAt(station)
  if (oldest === null) return 'Belum ada data'
  return relativeTimeId(new Date(oldest).toISOString(), now)
}

export function formatLockedUntil(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return ''
  const target = new Date(iso).getTime()
  if (Number.isNaN(target)) return ''
  const remaining = target - now
  if (remaining <= 0) return ''
  const minutes = Math.ceil(remaining / MINUTE)
  if (minutes <= 1) return 'kurang dari 1 menit'
  return `${minutes} menit`
}
