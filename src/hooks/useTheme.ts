import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'siaga-bbm:theme:v1'

export type ThemeChoice = 'light' | 'dark'

function initialTheme(): ThemeChoice {
  if (typeof window === 'undefined') return 'light'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // localStorage bisa diblokir; pakai preferensi OS
  }
  if (typeof window.matchMedia !== 'function') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Tema terang/gelap: pilihan pengguna menang, tanpa pilihan ikuti OS. */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeChoice>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // simpan gagal; tetap pakai pilihan sesi ini
      }
      return next
    })
  }, [])

  return { theme, toggle }
}
