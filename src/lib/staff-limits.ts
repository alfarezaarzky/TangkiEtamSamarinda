/**
 * Batas khusus petugas (admin tidak dibatasi). Diterapkan di aplikasi dan dicatat per perangkat;
 * untuk produksi, aturan yang sama perlu diterapkan juga di fungsi database.
 */
export const STAFF_LIMITS = { cooldownMs: 3 * 60_000, perHour: 8 } as const
const HOUR = 3_600_000
const key = (id: string) => `tangki:staff:${id}:saves`

function load(id: string): number[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key(id)) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number') : []
  } catch {
    return []
  }
}

export interface LimitState {
  ok: boolean
  reason: 'cooldown' | 'hour' | null
  waitMs: number
  used: number
}

export function checkLimit(stationId: string, now: number): LimitState {
  const recent = load(stationId).filter((t) => now - t < HOUR)
  const used = recent.length
  if (used > 0) {
    const cool = STAFF_LIMITS.cooldownMs - (now - Math.max(...recent))
    if (cool > 0) return { ok: false, reason: 'cooldown', waitMs: cool, used }
    if (used >= STAFF_LIMITS.perHour) return { ok: false, reason: 'hour', waitMs: HOUR - (now - Math.min(...recent)), used }
  }
  return { ok: true, reason: null, waitMs: 0, used }
}

export function recordSave(stationId: string, now: number) {
  try {
    localStorage.setItem(key(stationId), JSON.stringify([...load(stationId).filter((t) => now - t < HOUR), now]))
  } catch {
    /* abaikan */
  }
}

export function formatWait(ms: number): string {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const ACCESS = {
  staff: [
    'Memperbarui stok & antrean SPBU yang ditugaskan',
    'Menulis catatan singkat untuk publik',
    'Mengunggah foto SPBU yang ditugaskan',
    'Mengganti PIN SPBU yang ditugaskan',
  ],
  adminOnly: [
    'Memperbarui stok semua SPBU tanpa PIN',
    'Mendaftarkan SPBU baru',
    'Memverifikasi, menonaktifkan, reset PIN, dan buka kunci',
  ],
} as const
