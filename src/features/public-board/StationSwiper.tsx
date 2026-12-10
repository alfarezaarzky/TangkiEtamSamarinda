import { useEffect, useId, useState } from 'react'
import { StationCard } from '../../components/StationCard'
import type { Station } from '../../lib/backend/types'

interface StationSwiperProps {
  stations: Station[]
  now: number
  autoMs?: number
}

/**
 * Swiper "wrapped" berisi kartu SPBU di Samarinda. Berjalan otomatis tanpa
 * tombol sebelumnya/berikutnya, dengan titik indikator netral (tanpa warna
 * aksen) agar tetap minimalis. Menghormati prefers-reduced-motion.
 */
export function StationSwiper({ stations, now, autoMs = 3800 }: StationSwiperProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const regionId = useId()
  const count = stations.length

  useEffect(() => {
    if (count <= 1 || paused) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count)
    }, autoMs)
    return () => window.clearInterval(timer)
  }, [count, paused, autoMs])

  if (count === 0) return null

  const activeIndex = index % count

  return (
    <section
      className="station-swiper"
      aria-roledescription="carousel"
      aria-label="Kartu SPBU di Samarinda"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <header className="station-swiper__head">
        <p className="station-swiper__eyebrow">Sekilas</p>
        <h2 className="station-swiper__title">Kartu SPBU di Samarinda</h2>
      </header>

      <div className="station-swiper__viewport">
        <div
          className="station-swiper__track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {stations.map((station, slideIndex) => {
            const active = slideIndex === activeIndex
            return (
              <div
                key={station.id}
                id={`${regionId}-slide-${slideIndex}`}
                className="station-swiper__slide"
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} dari ${count}`}
                aria-hidden={!active}
              >
                <StationCard station={station} now={now} index={0} />
              </div>
            )
          })}
        </div>
      </div>

      {count > 1 && (
        <div className="station-swiper__dots" role="tablist" aria-label="Pilih kartu SPBU">
          {stations.map((station, slideIndex) => (
            <button
              key={`dot-${station.id}`}
              type="button"
              role="tab"
              className={
                slideIndex === activeIndex
                  ? 'station-swiper__dot station-swiper__dot--active'
                  : 'station-swiper__dot'
              }
              aria-selected={slideIndex === activeIndex}
              aria-controls={`${regionId}-slide-${slideIndex}`}
              aria-label={`SPBU ${slideIndex + 1}: ${station.name}`}
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
