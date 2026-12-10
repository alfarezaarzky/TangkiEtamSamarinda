import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FuelPriceKpi } from './FuelPriceKpi'

describe('FuelPriceKpi', () => {
  it('menampilkan harga acuan hanya untuk jenis BBM yang tercatat di SPBU', () => {
    render(
      <FuelPriceKpi
        stations={[
          {
            fuel_stocks: [
              { fuel_type: 'pertalite', status: 'tersedia', updated_at: null },
              { fuel_type: 'solar', status: 'unknown', updated_at: null },
            ],
          },
          {
            fuel_stocks: [
              { fuel_type: 'pertalite', status: 'kosong', updated_at: null },
            ],
          },
        ]}
      />,
    )

    const section = screen.getByRole('region', { name: 'Harga BBM per liter' })
    expect(within(section).getByText('Acuan 10 Desember 2026')).toBeInTheDocument()
    expect(within(section).getByText('Pertalite')).toBeInTheDocument()
    expect(within(section).getByText(/Rp\s*10\.000/)).toBeInTheDocument()
    expect(within(section).getByText('Tercatat di 2 SPBU')).toBeInTheDocument()
    expect(within(section).getByText('Biosolar Subsidi')).toBeInTheDocument()
    expect(within(section).getByText(/Rp\s*6\.800/)).toBeInTheDocument()
    expect(within(section).queryByText('Pertamax Turbo')).not.toBeInTheDocument()
    expect(within(section).getByRole('link', { name: 'Tribun Kaltim' })).toHaveAttribute(
      'href',
      expect.stringContaining('1177385'),
    )
  })
})
