import { describe, expect, it } from 'vitest'
import {
  distanceKm,
  formatDistanceKm,
  googleMapsUrl,
  projectToSamarindaMap,
} from './geo'

describe('geo helpers Samarinda', () => {
  it('menghitung jarak Haversine antara SPBU Kesuma Bangsa dan Slamet Riyadi', () => {
    const kesuma = { latitude: -0.502, longitude: 117.151 }
    const slamet = { latitude: -0.528, longitude: 117.135 }
    const km = distanceKm(kesuma, slamet)
    expect(km).toBeGreaterThan(2.5)
    expect(km).toBeLessThan(4.5)
  })

  it('memformat jarak meter dan kilometer dalam format Indonesia', () => {
    expect(formatDistanceKm(0.45)).toBe('450 m')
    expect(formatDistanceKm(2.34)).toBe('2,3 km')
    expect(formatDistanceKm(null)).toBeNull()
  })

  it('membuat tautan Google Maps dari koordinat atau alamat', () => {
    expect(
      googleMapsUrl({
        name: 'SPBU COCO Pertamina 61.751.01',
        address: 'Jl. Kesuma Bangsa',
        latitude: -0.502,
        longitude: 117.151,
      }),
    ).toBe('https://www.google.com/maps/search/?api=1&query=-0.502,117.151')

    expect(
      googleMapsUrl({
        name: 'SPBU Baru',
        address: 'Jl. Juanda',
        latitude: null,
        longitude: null,
      }),
    ).toContain('https://www.google.com/maps/search/?api=1&query=')
  })

  it('memproyeksikan koordinat Samarinda ke dalam batas kanvas SVG', () => {
    const pos = projectToSamarindaMap(-0.502, 117.151)
    expect(pos.x).toBeGreaterThan(0)
    expect(pos.x).toBeLessThan(800)
    expect(pos.y).toBeGreaterThan(0)
    expect(pos.y).toBeLessThan(520)
  })
})
