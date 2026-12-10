import { useEffect, useId, useRef, useState } from 'react'

export interface InfoSlide {
  eyebrow?: string
  title: string
  body: string
  points?: string[]
  tone?: 'forest' | 'terracotta' | 'blue' | 'sand' | 'teal' | 'plum'
}

interface InfoSwiperProps {
  slides: InfoSlide[]
  label?: string
  autoMs?: number
  className?: string
  interactive?: boolean
}

/**
 * Slider informatif ringan tanpa dependensi dengan perpindahan otomatis dan
 * indikator titik yang dapat diklik. Menghormati prefers-reduced-motion.
 */
export function InfoSwiper({
  slides,
  label = 'Informasi',
  autoMs = 4000,
  className,
  interactive = true,
}: InfoSwiperProps) {
  const [index, setIndex] = useState(0)
  const regionId = useId()
  const rootRef = useRef<HTMLDivElement>(null)

  const count = slides.length

  useEffect(() => {
    if (count <= 1) return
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
  }, [count, autoMs])

  if (count === 0) return null

  const activeIndex = index % count

  return (
    <section
      ref={rootRef}
      className={className ? `info-swiper ${className}` : 'info-swiper'}
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="info-swiper__viewport">
        <div
          className="info-swiper__track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, slideIndex) => {
            const tone = slide.tone ?? 'sand'
            const active = slideIndex === activeIndex
            return (
              <article
                key={`${slide.title}-${slideIndex}`}
                className={`info-swiper__slide info-swiper__slide--${tone}${
                  active ? ' info-swiper__slide--active' : ''
                }`}
                id={`${regionId}-slide-${slideIndex}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} dari ${count}`}
                aria-hidden={!active}
              >
                <p className="info-swiper__eyebrow">
                  {slide.eyebrow ?? `Info ${slideIndex + 1}`}
                </p>
                <h3 className="info-swiper__title">{slide.title}</h3>
                <p className="info-swiper__body">{slide.body}</p>
                {slide.points && slide.points.length > 0 && (
                  <ul className="info-swiper__points">
                    {slide.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </article>
            )
          })}
        </div>
      </div>

      <div className="info-swiper__controls">
        {interactive ? (
          <div className="info-swiper__dots" role="tablist" aria-label="Pilih info">
            {slides.map((slide, slideIndex) => (
              <button
                key={`dot-${slide.title}-${slideIndex}`}
                type="button"
                role="tab"
                className={
                  slideIndex === activeIndex
                    ? 'info-swiper__dot info-swiper__dot--active'
                    : 'info-swiper__dot'
                }
                aria-selected={slideIndex === activeIndex}
                aria-controls={`${regionId}-slide-${slideIndex}`}
                aria-label={`Info ${slideIndex + 1}: ${slide.title}`}
                onClick={() => setIndex(slideIndex)}
              />
            ))}
          </div>
        ) : (
          <div className="info-swiper__dots" aria-hidden="true">
            {slides.map((slide, slideIndex) => (
              <span
                key={`dot-${slide.title}-${slideIndex}`}
                className={
                  slideIndex === activeIndex
                    ? 'info-swiper__dot info-swiper__dot--active'
                    : 'info-swiper__dot'
                }
              />
            ))}
          </div>
        )}

        <div className="info-swiper__nav">
          <span className="info-swiper__count" aria-hidden="true">
            {activeIndex + 1}/{count}
          </span>
        </div>
      </div>
    </section>
  )
}
