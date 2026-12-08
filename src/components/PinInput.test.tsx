import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PinInput } from './PinInput'

describe('PinInput', () => {
  it('hanya meneruskan 4 digit angka', () => {
    const onChange = vi.fn()
    render(<PinInput label="PIN SPBU" value="" onChange={onChange} />)

    const input = screen.getByLabelText(/PIN SPBU/)
    fireEvent.change(input, { target: { value: '12ab345' } })

    expect(onChange).toHaveBeenCalledWith('1234')
  })

  it('menampilkan pesan galat', () => {
    render(
      <PinInput
        label="PIN SPBU"
        value="12"
        onChange={() => {}}
        error="PIN harus 4 digit angka."
      />,
    )
    expect(screen.getByText('PIN harus 4 digit angka.')).toBeInTheDocument()
    expect(screen.getByLabelText(/PIN SPBU/)).toHaveAttribute('aria-invalid', 'true')
  })
})
