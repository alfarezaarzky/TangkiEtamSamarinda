import { useEffect, useId, useRef, useState } from 'react'
import { MapPinIcon } from '../../components/icons'
import type { Station } from '../../lib/backend/types'
import { useStationPhoto } from '../../lib/photos'

interface StationSwiperProps {
  stations: Station[]
  autoMs?: number
}

function StationSlide({
  station,
  active,
  slideIndex,
  count,
  slideId,
}: {
  station: Station
  active: boolean
  slideIndex: number
  count: number
  slideId: string
}) {
  const uploadedPhoto = useStationPhoto(station)
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null)

  return (
    <div
      id={slideId}
      className="station-swiper__slide"
      role="group"
      aria-roledescription="slide"
      aria-label={`${slideIndex + 1} dari ${count}`}
      aria-hidden={!active}
    >
      <article className="station-swiper__card">
        {uploadedPhoto && failedPhoto !== uploadedPhoto && (
          <img
            className="station-swiper__photo"
            src={uploadedPhoto}
            alt={`Foto ${station.name}`}
            onError={() => setFailedPhoto(uploadedPhoto)}
            loading="lazy"
          />
        )}
        <div className="station-swiper__info">
          <div className="station-swiper__card-head">
            {station.code && (
              <span className="station-swiper__code">{station.code}</span>
            )}
            {station.district && (
              <span className="station-swiper__district">
                <MapPinIcon width={14} height={14} />
                {station.district}
              </span>
            )}
          </div>
          <h2 className="station-swiper__name">{station.name}</h2>
          <p className="station-swiper__address">{station.address}</p>
          {station.operational_hours && (
            <p className="station-swiper__hours">{station.operational_hours}</p>
          )}
        </div>
      </article>
    </div>
  )
}

/**
 * Swiper ringkas berisi informasi umum SPBU. Menghormati prefers-reduced-motion.
 */
export function StationSwiper({ stations, autoMs = 2800 }: StationSwiperProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const regionId = useId()
  const viewportRef = useRef<HTMLDivElement>(null)
  const count = stations.length
  const activeIndex = count ? index % count : 0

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

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const left = viewport.clientWidth * activeIndex
    if (typeof viewport.scrollTo === 'function') {
      viewport.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' })
    } else {
      viewport.scrollLeft = left
    }
  }, [activeIndex])

  if (count === 0) return null

  function goToSlide(nextIndex: number) {
    const next = (nextIndex + count) % count
    setIndex(next)
  }

  return (
    <section
      className="station-swiper"
      aria-roledescription="carousel"
      aria-label="Kartu SPBU di Samarinda"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      <div className="station-swiper__carousel">
        <div
          ref={viewportRef}
          className="station-swiper__viewport"
          onScroll={(event) => {
            const viewport = event.currentTarget
            const next = Math.round(viewport.scrollLeft / viewport.clientWidth)
            if (next !== activeIndex && next < count) setIndex(next)
          }}
        >
          <div className="station-swiper__track">
            {stations.map((station, slideIndex) => {
              const active = slideIndex === activeIndex
              return (
                <StationSlide
                  key={station.id}
                  station={station}
                  active={active}
                  slideIndex={slideIndex}
                  count={count}
                  slideId={`${regionId}-slide-${slideIndex}`}
                />
              )
            })}
          </div>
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
              onClick={() => goToSlide(slideIndex)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
