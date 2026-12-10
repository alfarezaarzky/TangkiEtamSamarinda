import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import type { Station } from '../lib/backend/types'
import { StationCard } from './StationCard'

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0)

function makeStation(overrides: Partial<Station> = {}): Station {
  return {
    id: 'station-1',
    name: 'SPBU COCO Pertamina 61.751.01',
    code: '61.751.01',
    address: 'Jl. Kesuma Bangsa, Kel. Bugis, Kec. Samarinda Kota',
    district: 'Samarinda Kota',
    latitude: -0.502,
    longitude: 117.151,
    operational_hours: '24 Jam',
    queue_level: 'lancar',
    verification_status: 'verified',
    is_active: true,
    note_text: null,
    note_at: null,
    created_at: new Date(NOW).toISOString(),
    fuel_stocks: [
      {
        fuel_type: 'pertalite',
        status: 'tersedia',
        updated_at: new Date(NOW - 20 * 60 * 1000).toISOString(),
      },
    ],
    ...overrides,
  }
}

function renderCard(
  station: Station,
  options?: {
    distanceKm?: number | null
    isFavorite?: boolean
    onToggleFavorite?: (id: string) => void
  },
) {
  return render(
    <MemoryRouter>
      <StationCard station={station} now={NOW} {...options} />
    </MemoryRouter>,
  )
}

describe('StationCard', () => {
  it('menampilkan status, umur data, kecamatan, dan kondisi antrean', () => {
    renderCard(makeStation(), { distanceKm: 1.4 })
    expect(screen.getByText('SPBU COCO Pertamina 61.751.01')).toBeInTheDocument()
    expect(screen.getByText('Tersedia')).toBeInTheDocument()
    // Umur data kartu (tanpa awalan) sama format dengan umur per-BBM: cek elemen foot-nya.
    expect(
      document.querySelector('.station-card__age')?.textContent,
    ).toBe('20 menit lalu')
    expect(screen.getByText('Samarinda Kota')).toBeInTheDocument()
    expect(screen.getByText('24 Jam')).toBeInTheDocument()
    expect(screen.getByText('~1,4 km')).toBeInTheDocument()
    expect(screen.getByText('Antrean Lancar')).toBeInTheDocument()
    expect(screen.queryByText('Perlu verifikasi ulang')).not.toBeInTheDocument()
  })

  it('menempatkan identitas di samping status dan aksi di bawahnya', () => {
    renderCard(makeStation())

    const card = document.querySelector('.station-card')
    const body = card?.querySelector('.station-card__body')
    expect(body?.firstElementChild).toHaveClass('station-card__identity')
    expect(body?.lastElementChild).toHaveAttribute('aria-label', 'Status BBM')
    expect(card?.lastElementChild).toHaveClass('station-card__foot')
  })

  it('menampilkan tanda perlu verifikasi ulang untuk data lama', () => {
    renderCard(
      makeStation({
        fuel_stocks: [
          {
            fuel_type: 'pertalite',
            status: 'terbatas',
            updated_at: new Date(NOW - 4 * 60 * 60 * 1000).toISOString(),
          },
        ],
      }),
    )
    expect(screen.getByText('Perlu verifikasi ulang')).toBeInTheDocument()
  })

  it('menampilkan lencana menunggu verifikasi admin', () => {
    renderCard(makeStation({ verification_status: 'pending' }))
    expect(screen.getByText('Menunggu verifikasi admin')).toBeInTheDocument()
  })

  it('memanggil onToggleFavorite saat tombol favorit ditekan', async () => {
    const user = userEvent.setup()
    const onToggleFavorite = vi.fn()
    renderCard(makeStation(), { isFavorite: false, onToggleFavorite })

    await user.click(
      screen.getByRole('button', {
        name: /Simpan SPBU COCO Pertamina 61\.751\.01 ke favorit/,
      }),
    )
    expect(onToggleFavorite).toHaveBeenCalledWith('station-1')
  })
})
