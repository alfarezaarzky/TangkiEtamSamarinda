import type { SelectableStatus } from './constants'

/**
 * Ambang indikator level stok (% kapasitas tangki). Status dihitung otomatis:
 *   level <= LEVEL_KOSONG_MAX            -> Kosong
 *   LEVEL_KOSONG_MAX < level < MIN       -> Terbatas
 *   level >= LEVEL_TERSEDIA_MIN          -> Tersedia
 * Ubah angka di sini bila kebijakan ambang berubah.
 */
export const LEVEL_KOSONG_MAX = 5
export const LEVEL_TERSEDIA_MIN = 40

export function statusFromLevel(level: number): SelectableStatus {
  if (level <= LEVEL_KOSONG_MAX) return 'kosong'
  if (level < LEVEL_TERSEDIA_MIN) return 'terbatas'
  return 'tersedia'
}

/** Nilai awal indikator dari status tersimpan (nilai angka asli tidak disimpan). */
export function levelFromStatus(status: SelectableStatus): number {
  return status === 'tersedia' ? 80 : status === 'terbatas' ? 25 : 0
}
