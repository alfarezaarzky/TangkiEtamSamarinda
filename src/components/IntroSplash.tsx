import { useEffect, useState } from 'react'

const INTRO_SESSION_KEY = 'siaga-bbm:intro-seen:v1'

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

export function IntroSplash() {
  const [phase, setPhase] = useState<'enter' | 'exit' | 'done'>(() =>
    shouldPlayIntro() ? 'enter' : 'done',
  )

  useEffect(() => {
    if (phase !== 'enter') return

    // Rantai timer: 1050ms masuk fase keluar, lalu 420ms lagi bersih dari DOM.
    // Timer "done" dibuat di dalam callback agar tidak ikut dibatalkan cleanup
    // saat fase berubah (bug lama: splash macet di --exit dan menutupi halaman).
    const exitTimer = window.setTimeout(() => {
      markIntroSeen()
      setPhase('exit')
      window.setTimeout(() => setPhase('done'), 420)
    }, 1050)

    return () => {
      window.clearTimeout(exitTimer)
    }
  }, [phase])

  if (phase === 'done') return null

  function handleSkip() {
    markIntroSeen()
    setPhase('exit')
    window.setTimeout(() => setPhase('done'), 420)
  }

  return (
    <div
      className={phase === 'exit' ? 'intro-splash intro-splash--exit' : 'intro-splash'}
      role="presentation"
      aria-hidden={phase === 'exit'}
    >
      <div className="intro-splash__inner">
        <div className="intro-splash__top">
          <span className="intro-splash__eyebrow">SPBU PERTAMINA SAMARINDA</span>
          <button type="button" className="intro-splash__skip" onClick={handleSkip}>
            Lewati
          </button>
        </div>


        <div className="intro-splash__center">
          <img className="intro-splash__logo-img" src="/logo-tangki-etam.png" alt="Logo Tangki Etam" />
          <span className="intro-splash__subtitle">
            Papan informasi stok BBM — SPBU Pertamina Samarinda
          </span>
        </div>

        <div className="intro-splash__rule" aria-hidden="true" />
      </div>
    </div>
  )
}
