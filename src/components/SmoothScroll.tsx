import { useEffect } from 'react'

/**
 * Smooth scroll untuk tautan jangkar di dalam halaman.
 * Memberi jarak aman terhadap header lengket dan menghormati
 * preferensi "kurangi animasi" milik pengguna.
 */

const HEADER_GAP = 20

function getHeaderOffset(): number {
  const header = document.querySelector<HTMLElement>('.site-header')
  return (header?.getBoundingClientRect().height ?? 0) + HEADER_GAP
}

function resolveTarget(href: string): HTMLElement | null {
  const id = decodeURIComponent(href.replace(/^#/, ''))
  if (!id) return null
  return document.getElementById(id)
}

export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let behavior: ScrollBehavior = motionQuery.matches ? 'auto' : 'smooth'

    function scrollToTarget(target: HTMLElement) {
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - getHeaderOffset())
      window.scrollTo({ top, behavior })
    }

    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const anchor =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
          : null
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href || href === '#') return

      const target = resolveTarget(href)
      if (!target) return

      event.preventDefault()
      scrollToTarget(target)

      if (window.location.hash !== href) {
        try {
          window.history.replaceState(null, '', href)
        } catch {
          // Abaikan bila riwayat tidak dapat diperbarui.
        }
      }
    }

    function handlePreferenceChange() {
      behavior = motionQuery.matches ? 'auto' : 'smooth'
    }

    document.addEventListener('click', handleClick)
    motionQuery.addEventListener?.('change', handlePreferenceChange)

    return () => {
      document.removeEventListener('click', handleClick)
      motionQuery.removeEventListener?.('change', handlePreferenceChange)
    }
  }, [])

  return null
}
