import { useEffect, useState } from 'react'

const INTRO_SESSION_KEY = 'siaga-bbm:intro-seen:v1'
const READY_DISPLAY_MS = 2700
const MAX_WAIT_MS = 4600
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

  useEffect(() => {
    if (phase !== 'enter') return

    const timer = window.setTimeout(() => {
      markIntroSeen()
      setPhase('exit')
    }, ready ? READY_DISPLAY_MS : MAX_WAIT_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [phase, ready])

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
        <div className="intro-splash__top">
          <span className="intro-splash__eyebrow">SPBU PERTAMINA SAMARINDA</span>
        </div>

        <div className="intro-splash__center">
          <img className="intro-splash__logo-img" src="/logo-tangki-etam.png" alt="Logo Tangki Etam" />
          <span className="intro-splash__subtitle">
            Menyiapkan informasi stok BBM SPBU Samarinda…
          </span>
        </div>

        <div className="intro-splash__rule" aria-hidden="true" />
      </div>
    </div>
  )
}
