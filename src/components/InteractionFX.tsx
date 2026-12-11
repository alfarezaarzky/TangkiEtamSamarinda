import { useEffect } from 'react'

/**
 * Efek interaksi global:
 * - Magnetik: kontrol bergeser halus saat kursor mendekat (bukan hanya hover).
 * - Sorotan: batas kartu menguat saat penunjuk mendekat.
 * - Ripple: gelombang kecil dari titik klik pada tombol dan chip.
 *
 * Hanya aktif pada perangkat berpenunjuk presisi (mouse/trackpad) dan
 * otomatis nonaktif bila pengguna memilih "kurangi animasi".
 */

const MAGNET_SELECTOR = [
  '.btn',
  '.tab',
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
  '.scon__card',
  '.plan',
  '.detail-photo',
  '.detail__card',
  '.staff-panel--auth',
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
  '.picker-item',
].join(',')

const SCROLL_REVEAL_SELECTOR = [
  '.info-swiper',
  '.info-swiper__slide',
  '.plan',
  '.plan > *',
  '.board-masthead__title',
  '.board-section__eyebrow',
  '.board-section__title',
  '.board-section__hint',
  '.board-section__meta',
  '.station-card',
  '.station-card__name',
  '.station-card__note',
  '.station-card__section-label',
  '.featured-strip__fig img',
  '.detail__section',
  '.detail-photo',
  '.station-map',
  '.home-map',
  '.page-title',
  '.page-subtitle',
  '.staff-panel',
  '.staff-panel__title',
  '.staff-panel__desc',
  '.staff-layout > *',
  '.sc__steps',
  '.scon__card',
  '.picker-stat',
  '.picker-item',
  '.staff-subcard',
  '.session-bar',
  '.level-input',
  '.section-title',
  '.admin-layout > *',
  '.admin-summary__card',
  '.admin-card',
  '.admin-user',
].join(',')

const TILT_SELECTOR = [
  '.station-card',
  '.admin-card',
  '.admin-summary__card',
  '.picker-item',
  '.picker-stat',
  '.scon__card',
  '.staff-panel--auth',
  '.staff-subcard',
  '.plan',
  '.detail__card',
].join(',')

const MAGNET_REACH = 84
const MAGNET_STRENGTH = 0.3
const MAGNET_MAX = 12
const SPOTLIGHT_REACH = 56
const PARALLAX_MAX = 32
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
    let revealObserver: IntersectionObserver | null = null
    let magnetEls: HTMLElement[] = []
    let spotlightEls: HTMLElement[] = []
    let tiltEls: HTMLElement[] = []
    let parallaxEls: HTMLElement[] = []
    let markers: HTMLElement[] = []
    let raf = 0
    let parallaxRaf = 0
    let refreshTimer = 0

    const pointer: Point = { x: 0, y: 0, active: false }
    const magnetState = new WeakMap<HTMLElement, MagnetState>()

    function refreshRevealTargets() {
      if (!revealObserver) return
      for (const el of document.querySelectorAll<HTMLElement>(SCROLL_REVEAL_SELECTOR)) {
        if (el.classList.contains('scroll-reveal')) continue
        el.classList.add('scroll-reveal')
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : []
        const siblingIndex = siblings.indexOf(el)
        el.style.setProperty(
          '--scroll-reveal-delay',
          `${Math.min(Math.max(siblingIndex, 0), 5) * 55}ms`,
        )
        revealObserver.observe(el)
      }
    }

    function clearScrollReveal() {
      revealObserver?.disconnect()
      revealObserver = null
      document.documentElement.classList.remove('has-scroll-reveal')
      for (const el of document.querySelectorAll<HTMLElement>('.scroll-reveal')) {
        el.classList.remove('scroll-reveal', 'scroll-reveal--visible')
        el.style.removeProperty('--scroll-reveal-delay')
      }
    }

    function clearParallax() {
      for (const el of parallaxEls) {
        el.style.removeProperty('--parallax-offset')
      }
    }

    function updateParallax() {
      parallaxRaf = 0
      if (motionQuery.matches) {
        clearParallax()
        return
      }

      for (const el of parallaxEls) {
        if (!el.isConnected) continue
        const speed = Number(el.dataset.parallaxSpeed)
        if (!Number.isFinite(speed)) continue
        const customMax = Number(el.dataset.parallaxMax)
        const limit = Number.isFinite(customMax) && customMax > 0 ? customMax : PARALLAX_MAX
        const rect = el.getBoundingClientRect()
        const previous = Number.parseFloat(el.style.getPropertyValue('--parallax-offset')) || 0
        const centerY = rect.top + rect.height / 2 - previous
        const offset = clamp(
          (window.innerHeight / 2 - centerY) * speed,
          -limit,
          limit,
        )
        el.style.setProperty('--parallax-offset', `${offset.toFixed(1)}px`)
      }
    }

    function scheduleParallax() {
      if (parallaxRaf || motionQuery.matches) return
      parallaxRaf = window.requestAnimationFrame(updateParallax)
    }

    function configureScrollReveal() {
      if (motionQuery.matches) {
        clearScrollReveal()
        clearParallax()
        return
      }

      if (!revealObserver && 'IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(
          (entries, observer) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue
              entry.target.classList.add('scroll-reveal--visible')
              observer.unobserve(entry.target)
            }
          },
          { rootMargin: '0px 0px -48px 0px', threshold: 0.08 },
        )
        document.documentElement.classList.add('has-scroll-reveal')
      }

      refreshRevealTargets()
    }

    function refreshTargets() {
      refreshTimer = 0
      magnetEls = Array.from(document.querySelectorAll<HTMLElement>(MAGNET_SELECTOR))
      spotlightEls = Array.from(
        document.querySelectorAll<HTMLElement>(SPOTLIGHT_SELECTOR),
      )
      tiltEls = Array.from(document.querySelectorAll<HTMLElement>(TILT_SELECTOR))
      parallaxEls = Array.from(
        document.querySelectorAll<HTMLElement>('[data-parallax-speed]'),
      )
      markers = Array.from(document.querySelectorAll<HTMLElement>(RIPPLE_SELECTOR))
      refreshRevealTargets()
      scheduleParallax()

      for (const el of magnetEls) if (!magnetState.has(el)) magnetState.set(el, { x: 0, y: 0, scale: 1 })

      const markerSet = new Set(markers)
      for (const el of magnetEls) if (!markerSet.has(el)) markers.push(el)

      for (const el of spotlightEls) el.classList.add('fx-spotlight')
      for (const el of tiltEls) el.classList.add('fx-tilt')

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
      for (const el of document.querySelectorAll<HTMLElement>('.fx-tilted')) {
        if (!el.isConnected || !tiltEls.includes(el)) {
          el.classList.remove('fx-tilted')
          el.style.removeProperty('--fx-rotate-x')
          el.style.removeProperty('--fx-rotate-y')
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

      for (const el of tiltEls) {
        if (!el.isConnected) continue
        const rect = el.getBoundingClientRect()
        const within =
          pointer.active &&
          px >= rect.left &&
          px <= rect.right &&
          py >= rect.top &&
          py <= rect.bottom

        if (within && rect.width > 0 && rect.height > 0) {
          const x = (px - rect.left - rect.width / 2) / (rect.width / 2)
          const y = (py - rect.top - rect.height / 2) / (rect.height / 2)
          el.classList.add('fx-tilted')
          el.style.setProperty('--fx-rotate-x', `${clamp(-y * 1.6, -1.6, 1.6).toFixed(2)}deg`)
          el.style.setProperty('--fx-rotate-y', `${clamp(x * 1.6, -1.6, 1.6).toFixed(2)}deg`)
        } else if (el.classList.contains('fx-tilted')) {
          el.classList.remove('fx-tilted')
          el.style.removeProperty('--fx-rotate-x')
          el.style.removeProperty('--fx-rotate-y')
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
      configureScrollReveal()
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
        for (const el of document.querySelectorAll<HTMLElement>('.fx-tilted')) {
          el.classList.remove('fx-tilted')
          el.style.removeProperty('--fx-rotate-x')
          el.style.removeProperty('--fx-rotate-y')
        }
        if (raf) {
          window.cancelAnimationFrame(raf)
          raf = 0
        }
        if (parallaxRaf) {
          window.cancelAnimationFrame(parallaxRaf)
          parallaxRaf = 0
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
      scheduleParallax()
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

    configureScrollReveal()
    refreshTargets()

    return () => {
      observer.disconnect()
      clearScrollReveal()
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
      if (parallaxRaf) window.cancelAnimationFrame(parallaxRaf)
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
      for (const el of document.querySelectorAll<HTMLElement>('.fx-tilt, .fx-tilted')) {
        el.classList.remove('fx-tilt', 'fx-tilted')
        el.style.removeProperty('--fx-rotate-x')
        el.style.removeProperty('--fx-rotate-y')
      }
      clearParallax()
      for (const el of document.querySelectorAll<HTMLElement>('.fx-ripple')) el.remove()
    }
  }, [])

  return null
}
