import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StatusSelector } from './StatusSelector'

describe('StatusSelector', () => {
  it('menggunakan role radiogroup dengan label jenis BBM', () => {
    render(
      <StatusSelector
        fuelKey="pertalite"
        fuelLabel="Pertalite"
        value={undefined}
        onChange={() => {}}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Pertalite' })).toBeInTheDocument()
  })

  it('memanggil onChange saat status dipilih', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <StatusSelector
        fuelKey="pertalite"
        fuelLabel="Pertalite"
        value={undefined}
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('radio', { name: 'Tersedia' }))
    expect(onChange).toHaveBeenCalledWith('tersedia')
  })

  it('menandai pilihan yang aktif', () => {
    render(
      <StatusSelector
        fuelKey="pertalite"
        fuelLabel="Pertalite"
        value="terbatas"
        onChange={() => {}}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Terbatas' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Tersedia' })).not.toBeChecked()
  })
})
