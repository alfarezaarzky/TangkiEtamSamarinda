import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'

/**
 * Efek tipografi ringan:
 * - SplitText: huruf muncul berjenjang dengan clip-path, dipicu saat terlihat.
 * - ScrambleText: teks "diacak" sebentar lalu menyusun dirinya, dipicu saat terlihat.
 *
 * Keduanya menghormati prefers-reduced-motion dan tetap menyediakan
 * teks final lewat elemen sr-only agar tetap terbaca pembaca layar.
 */

type TextTag =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'p'
  | 'span'
  | 'div'
  | 'strong'
  | 'dt'
  | 'dd'

interface TextFXProps {
  text: string
  as?: TextTag
  className?: string
  id?: string
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_/[]{}=+*^?#'

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function useVisibleOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    if (typeof IntersectionObserver === 'undefined') return true
    return reducedMotion()
  })

  useEffect(() => {
    if (visible) return

    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px 14% 0px', threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  return { ref, visible }
}

export function SplitText({ text, as: Tag = 'span', className, id }: TextFXProps) {
  const { ref, visible } = useVisibleOnce<HTMLSpanElement>()
  const words = useMemo(
    () =>
      text
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ word, chars: Array.from(word) })),
    [text],
  )

  const classes = ['split-text', visible ? 'split-text--visible' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag id={id} className={classes}>
      <span className="sr-only">{text}</span>
      <span className="split-text__inner" ref={ref} aria-hidden="true">
        {words.map(({ word, chars }, wordIndex) => {
          const offset = words
            .slice(0, wordIndex)
            .reduce((total, entry) => total + entry.chars.length, 0)

          return (
            <Fragment key={`${word}-${wordIndex}`}>
              {wordIndex > 0 && ' '}
              <span className="split-text__word">
                {chars.map((char, charIndex) => (
                  <span
                    key={`${wordIndex}-${charIndex}`}
                    className="split-text__char"
                    style={
                      {
                        '--split-delay': `${Math.min((offset + charIndex) * 12, 240)}ms`,
                      } as CSSProperties
                    }
                  >
                    {char}
                  </span>
                ))}
              </span>
            </Fragment>
          )
        })}
      </span>
    </Tag>
  )
}

interface ScrambleTextProps extends TextFXProps {
  duration?: number
}

export function ScrambleText({
  text,
  as: Tag = 'span',
  className,
  id,
  duration = 560,
}: ScrambleTextProps) {
  const { ref, visible } = useVisibleOnce<HTMLSpanElement>()
  const [display, setDisplay] = useState('')
  const still = reducedMotion()

  useEffect(() => {
    if (!visible || still) return
    if (typeof window === 'undefined') return

    const startedAt = window.performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const revealed = Math.floor(progress * text.length)
      let next = ''

      for (let i = 0; i < text.length; i += 1) {
        const target = text[i]
        if (target === ' ' || i < revealed) {
          next += target
        } else if (target === '·' || target === ',' || target === '.') {
          next += target
        } else {
          next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        }
      }

      setDisplay(next)
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick)
      } else {
        setDisplay(text)
      }
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [duration, still, text, visible])

  const classes = ['scramble-text', visible ? 'scramble-text--visible' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag id={id} className={classes}>
      <span className="sr-only">{text}</span>
      <span className="scramble-text__inner" ref={ref} aria-hidden="true">
        {still ? text : display}
      </span>
    </Tag>
  )
}
