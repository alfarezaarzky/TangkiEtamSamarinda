import type { FuelType } from '../../lib/constants'
import type { Station } from '../../lib/backend/types'
import { getStationDistanceKm, type Coordinates } from '../../lib/geo'
import { getLatestUpdatedAt, isStationStale } from '../../lib/time'

export type SortOrder = 'name' | 'newest' | 'nearest' | 'most_available'

export interface StationFilterOptions {
  query?: string
  district?: string
  fuelFilter?: 'all' | FuelType
  includeLimited?: boolean
  onlyFresh?: boolean
  only24Hours?: boolean
  onlyFavorites?: boolean
  favoriteIds?: string[]
  now?: number
}

export function filterStations(
  stations: Station[],
  queryOrOptions: string | StationFilterOptions,
): Station[] {
  const options: StationFilterOptions =
    typeof queryOrOptions === 'string' ? { query: queryOrOptions } : queryOrOptions

  const term = (options.query ?? '').trim().toLowerCase()
  const district = options.district ?? 'all'
  const fuelFilter = options.fuelFilter ?? 'all'
  const includeLimited = options.includeLimited ?? false
  const onlyFresh = options.onlyFresh ?? false
  const only24Hours = options.only24Hours ?? false
  const onlyFavorites = options.onlyFavorites ?? false
  const favoriteSet = new Set(options.favoriteIds ?? [])
  const now = options.now ?? Date.now()

  return stations.filter((station) => {
    if (term) {
      const haystack = [
        station.name,
        station.address,
        station.code ?? '',
        station.district ?? '',
        station.note_text ?? '',
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(term)) return false
    }

    if (district !== 'all' && station.district !== district) {
      return false
    }

    if (fuelFilter !== 'all') {
      const hasMatch = station.fuel_stocks.some((stock) => {
        if (stock.fuel_type !== fuelFilter) return false
        if (stock.status === 'tersedia') return true
        return includeLimited && stock.status === 'terbatas'
      })
      if (!hasMatch) return false
    }

    if (onlyFresh && isStationStale(station, now)) {
      return false
    }

    if (only24Hours && !(station.operational_hours ?? '').toLowerCase().includes('24')) {
      return false
    }

    if (onlyFavorites && !favoriteSet.has(station.id)) {
      return false
    }

    return true
  })
}

function availableFuelScore(station: Station): number {
  let score = 0
  for (const stock of station.fuel_stocks) {
    if (stock.status === 'tersedia') score += 2
    else if (stock.status === 'terbatas') score += 1
  }
  return score
}

export function sortStations(
  stations: Station[],
  order: SortOrder,
  userCoords: Coordinates | null = null,
): Station[] {
  if (order === 'name') return stations

  if (order === 'newest') {
    return [...stations].sort((a, b) => {
      const aTime = getLatestUpdatedAt(a) ?? 0
      const bTime = getLatestUpdatedAt(b) ?? 0
      return bTime - aTime
    })
  }

  if (order === 'most_available') {
    return [...stations].sort((a, b) => {
      const diff = availableFuelScore(b) - availableFuelScore(a)
      if (diff !== 0) return diff
      return (getLatestUpdatedAt(b) ?? 0) - (getLatestUpdatedAt(a) ?? 0)
    })
  }

  // nearest
  return [...stations].sort((a, b) => {
    const distA = getStationDistanceKm(a, userCoords)
    const distB = getStationDistanceKm(b, userCoords)
    if (distA === null && distB === null) return a.name.localeCompare(b.name, 'id')
    if (distA === null) return 1
    if (distB === null) return -1
    return distA - distB
  })
}
