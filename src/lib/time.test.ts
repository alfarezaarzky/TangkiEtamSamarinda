import { describe, expect, it } from 'vitest'
import type { Station } from './backend/types'
import { FUEL_TYPES, STALE_THRESHOLD_MS } from './constants'
import {
  getOldestUpdatedAt,
  isStationStale,
  oldestAgeLabel,
  relativeTimeId,
} from './time'

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0)
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

function iso(offsetMs: number): string {
  return new Date(NOW - offsetMs).toISOString()
}

function makeStation(updatedAt: Array<string | null>): Station {
  return {
    id: 'test',
    name: 'SPBU Test',
    code: null,
    address: 'Jl. Test',
    district: 'Samarinda Kota',
    latitude: null,
    longitude: null,
    operational_hours: null,
    queue_level: 'unknown',
    verification_status: 'verified',
    is_active: true,
    note_text: null,
    note_at: null,
    created_at: iso(0),
    fuel_stocks: FUEL_TYPES.map((fuel, index) => ({
      fuel_type: fuel.key,
      status: 'tersedia',
      updated_at: updatedAt[index] ?? null,
    })),
  }
}

describe('relativeTimeId', () => {
  it('menampilkan "baru saja" untuk kurang dari satu menit', () => {
    expect(relativeTimeId(iso(30_000), NOW)).toBe('baru saja')
  })

  it('menampilkan menit', () => {
    expect(relativeTimeId(iso(20 * MINUTE), NOW)).toBe('20 menit lalu')
  })

  it('menampilkan jam', () => {
    expect(relativeTimeId(iso(2 * HOUR), NOW)).toBe('2 jam lalu')
  })

  it('menampilkan hari', () => {
    expect(relativeTimeId(iso(3 * 24 * HOUR), NOW)).toBe('3 hari lalu')
  })

  it('menampilkan "Belum ada data" untuk null', () => {
    expect(relativeTimeId(null, NOW)).toBe('Belum ada data')
  })
})

describe('isStationStale', () => {
  it('false bila data tertua masih di bawah 3 jam', () => {
    const station = makeStation([iso(HOUR), iso(2 * HOUR)])
    expect(isStationStale(station, NOW)).toBe(false)
  })

  it('true bila data tertua melewati 3 jam', () => {
    const station = makeStation([iso(HOUR), iso(4 * HOUR)])
    expect(isStationStale(station, NOW)).toBe(true)
  })

  it('true bila belum ada data sama sekali', () => {
    const station = makeStation([null, null, null, null, null])
    expect(isStationStale(station, NOW)).toBe(true)
  })

  it('memakai ambang yang dapat dikonfigurasi', () => {
    const station = makeStation([iso(2 * HOUR)])
    expect(isStationStale(station, NOW, STALE_THRESHOLD_MS)).toBe(false)
    expect(isStationStale(station, NOW, HOUR)).toBe(true)
  })
})

describe('getOldestUpdatedAt & oldestAgeLabel', () => {
  it('memilih waktu pembaruan paling lama', () => {
    const station = makeStation([iso(30 * MINUTE), iso(2 * HOUR), null])
    expect(getOldestUpdatedAt(station)).toBe(NOW - 2 * HOUR)
    expect(oldestAgeLabel(station, NOW)).toBe('2 jam lalu')
  })

  it('mengembalikan null bila tidak ada pembaruan', () => {
    const station = makeStation([null])
    expect(getOldestUpdatedAt(station)).toBeNull()
    expect(oldestAgeLabel(station, NOW)).toBe('Belum ada data')
  })
})
