import { useCallback, useEffect, useState } from 'react'
import { FAVORITES_STORAGE_KEY } from '../lib/constants'

function readFavorites(): string[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavorites())

  useEffect(() => {
    if (typeof localStorage === 'undefined') return
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds))
    } catch {
      // Abaikan bila storage penuh atau diblokir.
    }
  }, [favoriteIds])

  const isFavorite = useCallback(
    (stationId: string) => favoriteIds.includes(stationId),
    [favoriteIds],
  )

  const toggleFavorite = useCallback((stationId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId],
    )
  }, [])

  return { favoriteIds, isFavorite, toggleFavorite }
}
