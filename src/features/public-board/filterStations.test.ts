import { describe, expect, it } from 'vitest'
import type { Station } from '../../lib/backend/types'
import { filterStations, sortStations } from './filterStations'

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0)

function station(overrides: Partial<Station>): Station {
  return {
    id: overrides.id ?? 'id',
    name: overrides.name ?? 'SPBU',
    code: overrides.code ?? null,
    address: overrides.address ?? 'Alamat',
    district: overrides.district ?? 'Samarinda Kota',
    latitude: overrides.latitude ?? null,
    longitude: overrides.longitude ?? null,
    operational_hours: overrides.operational_hours ?? '06.00 – 22.00 WITA',
    queue_level: overrides.queue_level ?? 'unknown',
    verification_status: 'verified',
    is_active: true,
    note_text: null,
    note_at: null,
    created_at: '2026-12-07T00:00:00.000Z',
    fuel_stocks: overrides.fuel_stocks ?? [],
  }
}

const stations: Station[] = [
  station({
    id: 'a',
    name: 'SPBU COCO Pertamina 61.751.01',
    address: 'Jl. Kesuma Bangsa, Samarinda Kota',
    district: 'Samarinda Kota',
    operational_hours: '24 Jam',
    latitude: -0.502,
    longitude: 117.151,
    fuel_stocks: [
      {
        fuel_type: 'pertalite',
        status: 'tersedia',
        updated_at: new Date(NOW - 15 * 60 * 1000).toISOString(),
      },
    ],
  }),
  station({
    id: 'b',
    name: 'SPBU Pertamina 64.751.03',
    address: 'Jl. Ir. H. Juanda, Samarinda Ulu',
    district: 'Samarinda Ulu',
    latitude: -0.4875,
    longitude: 117.129,
    fuel_stocks: [
      {
        fuel_type: 'pertalite',
        status: 'terbatas',
        updated_at: new Date(NOW - 4 * 60 * 60 * 1000).toISOString(),
      },
    ],
  }),
  station({
    id: 'c',
    name: 'SPBU Pertamina 64.751.18',
    address: 'Jl. H.M. Rifaddin, Loa Janan Ilir',
    district: 'Loa Janan Ilir',
    latitude: -0.5565,
    longitude: 117.116,
    fuel_stocks: [
      {
        fuel_type: 'pertamax',
        status: 'tersedia',
        updated_at: new Date(NOW - 30 * 60 * 1000).toISOString(),
      },
    ],
  }),
]

describe('filterStations', () => {
  it('mencocokkan nama tanpa membedakan huruf besar/kecil', () => {
    const result = filterStations(stations, 'cOcO')
    expect(result.map((item) => item.id)).toEqual(['a'])
  })

  it('mencocokkan alamat dan kecamatan', () => {
    const result = filterStations(stations, 'juanda')
    expect(result.map((item) => item.id)).toEqual(['b'])
  })

  it('menyaring berdasarkan kecamatan, status terbatas, data segar, 24 jam, dan favorit', () => {
    expect(
      filterStations(stations, { district: 'Samarinda Ulu' }).map((s) => s.id),
    ).toEqual(['b'])

    expect(
      filterStations(stations, {
        fuelFilter: 'pertalite',
        includeLimited: false,
      }).map((s) => s.id),
    ).toEqual(['a'])

    expect(
      filterStations(stations, {
        fuelFilter: 'pertalite',
        includeLimited: true,
      }).map((s) => s.id),
    ).toEqual(['a', 'b'])

    expect(
      filterStations(stations, { onlyFresh: true, now: NOW }).map((s) => s.id),
    ).toEqual(['a', 'c'])

    expect(filterStations(stations, { only24Hours: true }).map((s) => s.id)).toEqual([
      'a',
    ])

    expect(
      filterStations(stations, { onlyFavorites: true, favoriteIds: ['c'] }).map(
        (s) => s.id,
      ),
    ).toEqual(['c'])
  })
})

describe('sortStations', () => {
  it('mengurutkan berdasarkan data terbaru', () => {
    const withTimes = [
      station({
        id: 'old',
        fuel_stocks: [
          { fuel_type: 'pertalite', status: 'tersedia', updated_at: '2026-12-07T00:00:00.000Z' },
        ],
      }),
      station({
        id: 'new',
        fuel_stocks: [
          { fuel_type: 'pertalite', status: 'tersedia', updated_at: '2026-12-07T02:00:00.000Z' },
        ],
      }),
    ]
    expect(sortStations(withTimes, 'newest').map((item) => item.id)).toEqual(['new', 'old'])
  })

  it('mengurutkan berdasarkan jarak terdekat dari koordinat pengguna', () => {
    const userAtJuanda = { latitude: -0.488, longitude: 117.13 }
    const ordered = sortStations(stations, 'nearest', userAtJuanda)
    expect(ordered.map((item) => item.id)).toEqual(['b', 'a', 'c'])
  })
})
