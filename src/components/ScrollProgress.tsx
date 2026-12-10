import { useEffect } from 'react'

export function ScrollProgress() {
  useEffect(() => {
    const progress = document.querySelector<HTMLElement>('.scroll-progress__bar')
    if (!progress) return

    let raf = 0

    function update() {
      raf = 0
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0
      progress?.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, ratio))))
    }

    function scheduleUpdate() {
      if (raf) return
      raf = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    update()

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span className="scroll-progress__bar" />
    </div>
  )
}
