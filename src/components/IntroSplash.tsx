import { useEffect, useRef, useState } from 'react'

const INTRO_SESSION_KEY = 'siaga-bbm:intro-seen:v1'
const READY_DISPLAY_MS = 1700
const MAX_WAIT_MS = 3600
const EXIT_MS = 420

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1'
  } catch {
    return true
  }
}

function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, '1')
  } catch {
    // Abaikan bila sessionStorage tidak tersedia
  }
}

export function IntroSplash({ ready = true }: { ready?: boolean }) {
  const [phase, setPhase] = useState<'enter' | 'exit' | 'done'>(() =>
    shouldPlayIntro() ? 'enter' : 'done',
  )
  const mountedAtRef = useRef<number | null>(null)

  useEffect(() => {
    if (phase !== 'enter') return
    if (mountedAtRef.current === null) mountedAtRef.current = Date.now()

    const elapsed = Date.now() - mountedAtRef.current
    const limit = ready ? READY_DISPLAY_MS : MAX_WAIT_MS
    const delay = Math.max(0, limit - elapsed)

    const finish = () => {
      markIntroSeen()
      setPhase('exit')
    }

    if (delay === 0) {
      finish()
      return
    }

    const timer = window.setTimeout(finish, delay)
    return () => window.clearTimeout(timer)
  }, [phase, ready])

  useEffect(() => {
    if (phase !== 'enter') return

    const skip = () => {
      markIntroSeen()
      setPhase('exit')
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        skip()
      }
    }

    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'exit') return
    const timer = window.setTimeout(() => setPhase('done'), EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (phase === 'done') return null

  return (
    <div
      className={phase === 'exit' ? 'intro-splash intro-splash--exit' : 'intro-splash'}
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman publik Tangki Etam"
      aria-busy={phase === 'enter'}
      aria-hidden={phase === 'exit'}
    >
      <div className="intro-splash__inner">
        <div className="intro-splash__brand">
          <img
            className="intro-splash__logo-img"
            src="/logo-tangki-etam.png"
            alt="Logo Tangki Etam"
          />
          <span className="intro-splash__logo-sep" aria-hidden="true" />
          <img
            className="intro-splash__logo-img intro-splash__logo-img--samarinda"
            src="/img/logo-samarinda-240.png"
            alt="Logo Kota Samarinda"
          />
        </div>

        <div className="intro-splash__top">
          <span className="intro-splash__eyebrow">SPBU PERTAMINA SAMARINDA</span>
        </div>

        <div className="intro-splash__center">
          <span className="intro-splash__title">Tangki Etam</span>
          <span className="intro-splash__subtitle">
            Menyiapkan informasi stok BBM SPBU Samarinda…
          </span>
        </div>

        <div className="intro-splash__rule" aria-hidden="true" />
        <span className="intro-splash__hint">Ketuk di mana saja untuk melanjutkan</span>
      </div>
    </div>
  )
}
