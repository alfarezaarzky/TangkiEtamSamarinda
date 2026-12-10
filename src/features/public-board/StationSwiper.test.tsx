import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Station } from '../../lib/backend/types'
import { StationSwiper } from './StationSwiper'

function makeStation(id: string, name: string): Station {
  return {
    id,
    name,
    code: null,
    address: 'Jalan Samarinda',
    district: 'Samarinda Kota',
    latitude: null,
    longitude: null,
    operational_hours: '24 Jam',
    queue_level: 'unknown',
    verification_status: 'verified',
    is_active: true,
    note_text: null,
    note_at: null,
    created_at: '2026-12-10T00:00:00.000Z',
    fuel_stocks: [],
  }
}

describe('StationSwiper', () => {
  it('menampilkan foto yang diunggah dan dapat digeser dengan scroll', () => {
    localStorage.setItem(
      'tangki:foto:station-1',
      'data:image/png;base64,dGVzdA==',
    )
    const stations = [
      makeStation('station-1', 'SPBU Pertama'),
      makeStation('station-2', 'SPBU Kedua'),
    ]

    try {
      const { container } = render(<StationSwiper stations={stations} autoMs={60_000} />)

      expect(screen.getByRole('img', { name: 'Foto SPBU Pertama' })).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /sebelumnya|berikutnya/i }),
      ).not.toBeInTheDocument()

      const viewport = container.querySelector<HTMLElement>('.station-swiper__viewport')
      if (!viewport) throw new Error('Viewport swiper tidak ditemukan.')
      Object.defineProperty(viewport, 'clientWidth', { configurable: true, value: 200 })
      viewport.scrollLeft = 200
      fireEvent.scroll(viewport)

      expect(
        screen.getByRole('tab', { name: 'SPBU 2: SPBU Kedua' }),
      ).toHaveAttribute('aria-selected', 'true')
    } finally {
      localStorage.removeItem('tangki:foto:station-1')
    }
  })

  it('berpindah otomatis dengan interval pendek', () => {
    vi.useFakeTimers()
    try {
      const { container } = render(
        <StationSwiper
          stations={[
            makeStation('station-1', 'SPBU Pertama'),
            makeStation('station-2', 'SPBU Kedua'),
          ]}
        />,
      )
      const viewport = container.querySelector<HTMLElement>('.station-swiper__viewport')
      if (!viewport) throw new Error('Viewport swiper tidak ditemukan.')
      Object.defineProperty(viewport, 'clientWidth', { configurable: true, value: 200 })
      Object.defineProperty(viewport, 'scrollTo', {
        configurable: true,
        value: ({ left }: ScrollToOptions) => {
          viewport.scrollLeft = left ?? 0
        },
      })

      act(() => {
        vi.advanceTimersByTime(3500)
      })

      expect(
        screen.getByRole('tab', { name: 'SPBU 2: SPBU Kedua' }),
      ).toHaveAttribute('aria-selected', 'true')
      expect(viewport.scrollLeft).toBe(200)
    } finally {
      vi.useRealTimers()
    }
  })
})
