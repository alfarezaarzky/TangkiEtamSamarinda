import { useCallback, useState } from 'react'
import type { Coordinates } from '../lib/geo'

export type GeolocationStatus = 'idle' | 'loading' | 'active' | 'denied' | 'error' | 'unsupported'

export function useGeolocation() {
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [status, setStatus] = useState<GeolocationStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unsupported')
      setErrorMessage('Perangkat atau browser ini tidak mendukung GPS.')
      return
    }

    setStatus('loading')
    setErrorMessage(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setStatus('active')
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied')
          setErrorMessage('Izin lokasi ditolak. Aktifkan izin lokasi di browser untuk mengurutkan SPBU terdekat.')
        } else {
          setStatus('error')
          setErrorMessage('Tidak dapat memperoleh posisi GPS saat ini. Coba lagi.')
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    )
  }, [])

  const clearLocation = useCallback(() => {
    setCoords(null)
    setStatus('idle')
    setErrorMessage(null)
  }, [])

  return { coords, status, errorMessage, requestLocation, clearLocation }
}
