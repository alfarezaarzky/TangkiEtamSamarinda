import type { Station } from './backend/types'

export interface Coordinates {
  latitude: number
  longitude: number
}

/** Pusat Kota Samarinda (Tepian Mahakam / Samarinda Kota). */
export const SAMARINDA_CENTER: Coordinates = {
  latitude: -0.5021,
  longitude: 117.1536,
}

/** Batas geografis peta vektor Samarinda. */
export const SAMARINDA_BOUNDS = {
  minLat: -0.575,
  maxLat: -0.435,
  minLng: 117.088,
  maxLng: 117.205,
} as const

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180
}

/** Menghitung jarak garis lurus (Haversine) dalam kilometer. */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const earthRadiusKm = 6371
  const dLat = toRadians(to.latitude - from.latitude)
  const dLng = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadiusKm * c
}

export function getStationDistanceKm(
  station: Pick<Station, 'latitude' | 'longitude'>,
  userCoords: Coordinates | null,
): number | null {
  if (!userCoords || station.latitude === null || station.longitude === null) {
    return null
  }
  return distanceKm(userCoords, {
    latitude: station.latitude,
    longitude: station.longitude,
  })
}

export function formatDistanceKm(km: number | null): string | null {
  if (km === null) return null
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${km.toFixed(1).replace('.', ',')} km`
}

export function googleMapsUrl(
  station: Pick<Station, 'name' | 'address' | 'latitude' | 'longitude'>,
): string {
  if (station.latitude !== null && station.longitude !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`
  }
  const query = encodeURIComponent(`${station.name}, ${station.address}, Samarinda`)
  return `https://www.google.com/maps/search/?api=1&query=${query}`
}

/**
 * Memproyeksikan koordinat (lat, lng) Samarinda ke persentase (x, y) pada kanvas SVG 800x520.
 */
export function projectToSamarindaMap(
  lat: number,
  lng: number,
  width = 800,
  height = 520,
): { x: number; y: number } {
  const { minLat, maxLat, minLng, maxLng } = SAMARINDA_BOUNDS
  const clampedLng = Math.min(maxLng, Math.max(minLng, lng))
  const clampedLat = Math.min(maxLat, Math.max(minLat, lat))

  const xRatio = (clampedLng - minLng) / (maxLng - minLng)
  const yRatio = (maxLat - clampedLat) / (maxLat - minLat)

  const padX = 48
  const padY = 42
  return {
    x: padX + xRatio * (width - padX * 2),
    y: padY + yRatio * (height - padY * 2),
  }
}
