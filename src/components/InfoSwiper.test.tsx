import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { InfoSwiper } from './InfoSwiper'

describe('InfoSwiper', () => {
  it('menjalankan slide otomatis tanpa kontrol saat mode non-interaktif', () => {
    vi.useFakeTimers()
    try {
      const { container } = render(
        <InfoSwiper
          autoMs={3000}
          interactive={false}
          slides={[
            { title: 'Info pertama', body: 'Isi pertama' },
            { title: 'Info kedua', body: 'Isi kedua' },
          ]}
        />,
      )

      expect(container.querySelector('.info-swiper__controls button')).toBeNull()
      act(() => {
        vi.advanceTimersByTime(3000)
      })
      expect(screen.getByRole('group', { name: '2 dari 2' })).toHaveAttribute(
        'aria-hidden',
        'false',
      )
    } finally {
      vi.useRealTimers()
    }
  })

  it('tetap berganti otomatis saat pointer berada di atasnya', () => {
    vi.useFakeTimers()
    try {
      const { container } = render(
        <InfoSwiper
          autoMs={3000}
          slides={[
            { title: 'Info pertama', body: 'Isi pertama' },
            { title: 'Info kedua', body: 'Isi kedua' },
          ]}
        />,
      )
      const swiper = container.querySelector('.info-swiper')
      if (!swiper) throw new Error('Swiper informasi tidak ditemukan.')
      fireEvent.mouseEnter(swiper)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(screen.getByRole('tab', { name: 'Info 2: Info kedua' })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    } finally {
      vi.useRealTimers()
    }
  })
})
