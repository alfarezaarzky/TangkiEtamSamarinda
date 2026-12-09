import { useEffect } from 'react'

/**
 * Efek interaksi global:
 * - Magnetik: kontrol bergeser halus saat kursor mendekat (bukan hanya hover).
 * - Sorotan: kartu memancarkan cahaya lembut yang mengikuti kursor.
 * - Ripple: gelombang kecil dari titik klik pada tombol dan chip.
 *
 * Hanya aktif pada perangkat berpenunjuk presisi (mouse/trackpad) dan
 * otomatis nonaktif bila pengguna memilih "kurangi animasi".
 */

const MAGNET_SELECTOR = [
  '.btn',
  '.tab',
  '.theme-toggle',
  '.fav-btn',
  '.filter-chip',
  '.fuel-chip',
  '.view-toggle__btn',
  '.station-card__plan-btn',
  '.plan__icon-btn',
  '.plan__clear',
  '.sc__home',
  '.sc__out',
  '.pinpad__key',
  '.lv-quick button',
  '.quick-chips button',
  '.status-selector__options label',
  '.intro-splash__skip',
  '.detail__back',
  '.sc__brand',
  '.station-card__map-link',
  '.station-card__link',
].join(',')

const SPOTLIGHT_SELECTOR = [
  '.station-card',
  '.admin-card',
  '.admin-summary__card',
  '.picker-item',
  '.picker-stat',
  '.featured-strip__fig',
  '.plan',
  '.detail-photo',
  '.detail__card',
  '.staff-subcard',
  '.level-input',
  '.session-bar',
  '.history-item',
  '.home-map .sm',
].join(',')

const RIPPLE_SELECTOR = [
  '.btn',
  '.filter-chip',
  '.fuel-chip',
  '.fav-btn',
  '.theme-toggle',
  '.view-toggle__btn',
  '.station-card__plan-btn',
  '.plan__icon-btn',
  '.plan__clear',
  '.sc__home',
  '.sc__out',
  '.pinpad__key',
  '.lv-quick button',
  '.quick-chips button',
  '.status-selector__options label',
  '.intro-splash__skip',
  '.picker-item',
].join(',')

const MAGNET_REACH = 72
const MAGNET_STRENGTH = 0.24
const MAGNET_MAX = 9
const SPOTLIGHT_REACH = 56
const EASING = 0.22
const SETTLE = 0.08

interface MagnetState {
  x: number
  y: number
  scale: number
}

interface Point {
  x: number
  y: number
  active: boolean
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function InteractionFX() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

    let enabled = !motionQuery.matches && pointerQuery.matches
    let magnetEls: HTMLElement[] = []
    let spotlightEls: HTMLElement[] = []
    let markers: HTMLElement[] = []
    let raf = 0
    let refreshTimer = 0

    const pointer: Point = { x: 0, y: 0, active: false }
    const magnetState = new WeakMap<HTMLElement, MagnetState>()

    function refreshTargets() {
      refreshTimer = 0
      magnetEls = Array.from(document.querySelectorAll<HTMLElement>(MAGNET_SELECTOR))
      spotlightEls = Array.from(
        document.querySelectorAll<HTMLElement>(SPOTLIGHT_SELECTOR),
      )
      markers = Array.from(document.querySelectorAll<HTMLElement>(RIPPLE_SELECTOR))

      for (const el of magnetEls) if (!magnetState.has(el)) magnetState.set(el, { x: 0, y: 0, scale: 1 })

      const markerSet = new Set(markers)
      for (const el of magnetEls) if (!markerSet.has(el)) markers.push(el)

      for (const el of spotlightEls) el.classList.add('fx-spotlight')

      // Bersihkan kelas magnetik pada elemen yang sudah tidak menjadi target.
      for (const el of document.querySelectorAll<HTMLElement>('.fx-magnetic')) {
        if (!el.isConnected || !magnetEls.includes(el)) {
          el.classList.remove('fx-magnetic')
          el.style.translate = ''
          el.style.scale = ''
        }
      }
      for (const el of document.querySelectorAll<HTMLElement>('.fx-lit')) {
        if (!el.isConnected || !spotlightEls.includes(el)) {
          el.classList.remove('fx-lit')
          el.style.removeProperty('--fx-mx')
          el.style.removeProperty('--fx-my')
        }
      }
    }

    function scheduleRefresh() {
      if (refreshTimer) return
      refreshTimer = window.setTimeout(refreshTargets, 120)
    }

    function tick() {
      raf = 0
      if (!enabled) return

      const px = pointer.x
      const py = pointer.y
      let busy = false

      // Magnetik: baca rect dulu, lalu terapkan setelahnya agar tidak
      // memicu reflow berulang di dalam loop.
      const updates: Array<{ el: HTMLElement; x: number; y: number; scale: number }> = []

      for (const el of magnetEls) {
        if (!el.isConnected) continue
        if (el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true') continue

        const rect = el.getBoundingClientRect()
        const prev = magnetState.get(el) ?? { x: 0, y: 0, scale: 1 }
        const width = rect.width
        const height = rect.height
        if (width === 0 || height === 0) continue

        // Kembalikan ke posisi dasar sebelum diukur (rect ikut ter-translate).
        const cx = rect.left - prev.x + width / 2
        const cy = rect.top - prev.y + height / 2
        const dx = px - cx
        const dy = py - cy
        const reachX = width / 2 + MAGNET_REACH
        const reachY = height / 2 + MAGNET_REACH
        const distance = Math.hypot(dx / reachX, dy / reachY)

        let targetX = 0
        let targetY = 0
        let targetScale = 1

        if (pointer.active && distance < 1) {
          const pull = (1 - distance) ** 1.6
          targetX = clamp(dx * MAGNET_STRENGTH * pull, -MAGNET_MAX, MAGNET_MAX)
          targetY = clamp(dy * MAGNET_STRENGTH * pull, -MAGNET_MAX, MAGNET_MAX)
          targetScale = 1 + 0.035 * pull
        }

        const nextX = prev.x + (targetX - prev.x) * EASING
        const nextY = prev.y + (targetY - prev.y) * EASING
        const nextScale = prev.scale + (targetScale - prev.scale) * EASING
        const moving =
          Math.abs(targetX - nextX) > SETTLE ||
          Math.abs(targetY - nextY) > SETTLE ||
          Math.abs(targetScale - nextScale) > 0.001

        if (moving) busy = true
        magnetState.set(el, { x: nextX, y: nextY, scale: nextScale })
        updates.push({ el, x: nextX, y: nextY, scale: nextScale })
      }

      for (const { el, x, y, scale } of updates) {
        const active =
          Math.abs(x) > SETTLE || Math.abs(y) > SETTLE || Math.abs(scale - 1) > 0.001
        if (active) {
          el.classList.add('fx-magnetic')
          el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
          el.style.scale = scale.toFixed(3)
        } else if (el.classList.contains('fx-magnetic')) {
          el.classList.remove('fx-magnetic')
          el.style.translate = ''
          el.style.scale = ''
        }
      }

      // Sorotan kartu: hanya saat kursor berada di dekat/di dalam kartu.
      for (const el of spotlightEls) {
        if (!el.isConnected) continue
        const rect = el.getBoundingClientRect()
        const within =
          pointer.active &&
          px >= rect.left - SPOTLIGHT_REACH &&
          px <= rect.right + SPOTLIGHT_REACH &&
          py >= rect.top - SPOTLIGHT_REACH &&
          py <= rect.bottom + SPOTLIGHT_REACH

        if (within) {
          el.classList.add('fx-lit')
          el.style.setProperty('--fx-mx', `${(px - rect.left).toFixed(1)}px`)
          el.style.setProperty('--fx-my', `${(py - rect.top).toFixed(1)}px`)
        } else if (el.classList.contains('fx-lit')) {
          el.classList.remove('fx-lit')
          el.style.removeProperty('--fx-mx')
          el.style.removeProperty('--fx-my')
        }
      }

      if (busy && enabled) raf = window.requestAnimationFrame(tick)
    }

    function scheduleTick() {
      if (!raf) raf = window.requestAnimationFrame(tick)
    }

    function handlePointerMove(event: PointerEvent) {
      if (!enabled) return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
      scheduleTick()
    }

    function handlePointerLeave() {
      pointer.active = false
      scheduleTick()
    }

    function handlePointerDown(event: PointerEvent) {
      if (!enabled || event.button !== 0) return
      const hit =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(RIPPLE_SELECTOR)
          : null
      if (!hit) return
      if (hit.matches(':disabled') || hit.getAttribute('aria-disabled') === 'true') return

      const rect = hit.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const size = Math.max(rect.width, rect.height) * 2.1
      const ripple = document.createElement('span')
      ripple.className = 'fx-ripple'
      ripple.style.width = `${size}px`
      ripple.style.height = `${size}px`
      ripple.style.left = `${event.clientX - rect.left}px`
      ripple.style.top = `${event.clientY - rect.top}px`
      hit.appendChild(ripple)
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
    }

    function handlePreferenceChange() {
      enabled = !motionQuery.matches && pointerQuery.matches
      if (!enabled) {
        pointer.active = false
        for (const el of document.querySelectorAll<HTMLElement>('.fx-magnetic')) {
          el.classList.remove('fx-magnetic')
          el.style.translate = ''
          el.style.scale = ''
        }
        for (const el of document.querySelectorAll<HTMLElement>('.fx-lit')) {
          el.classList.remove('fx-lit')
          el.style.removeProperty('--fx-mx')
          el.style.removeProperty('--fx-my')
        }
        if (raf) {
          window.cancelAnimationFrame(raf)
          raf = 0
        }
      } else {
        scheduleRefresh()
      }
    }

    function handleResize() {
      scheduleRefresh()
    }

    function handleScroll() {
      if (enabled) scheduleTick()
    }

    const observer = new MutationObserver(scheduleRefresh)
    observer.observe(document.body, { childList: true, subtree: true })

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerup', scheduleTick, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('blur', handlePointerLeave)
    document.addEventListener('pointerleave', handlePointerLeave)
    motionQuery.addEventListener?.('change', handlePreferenceChange)
    pointerQuery.addEventListener?.('change', handlePreferenceChange)

    refreshTargets()

    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', scheduleTick)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('blur', handlePointerLeave)
      document.removeEventListener('pointerleave', handlePointerLeave)
      motionQuery.removeEventListener?.('change', handlePreferenceChange)
      pointerQuery.removeEventListener?.('change', handlePreferenceChange)
      if (raf) window.cancelAnimationFrame(raf)
      if (refreshTimer) window.clearTimeout(refreshTimer)

      for (const el of document.querySelectorAll<HTMLElement>('.fx-magnetic')) {
        el.classList.remove('fx-magnetic')
        el.style.translate = ''
        el.style.scale = ''
      }
      for (const el of document.querySelectorAll<HTMLElement>('.fx-lit')) {
        el.classList.remove('fx-lit')
        el.style.removeProperty('--fx-mx')
        el.style.removeProperty('--fx-my')
      }
      for (const el of document.querySelectorAll<HTMLElement>('.fx-ripple')) el.remove()
    }
  }, [])

  return null
}
