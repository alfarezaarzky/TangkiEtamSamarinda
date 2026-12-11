import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { IntroSplash } from './IntroSplash'

describe('IntroSplash', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('menampilkan layar pembuka tanpa tombol lewati', () => {
    render(<IntroSplash ready={false} />)

    expect(screen.getByAltText('Logo Tangki Etam')).toBeInTheDocument()
    expect(screen.getByAltText('Logo Kota Samarinda')).toBeInTheDocument()
    expect(screen.getByText('SPBU PERTAMINA SAMARINDA')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Lewati' })).not.toBeInTheDocument()
  })

  it('tidak tampil ulang bila sesi sudah pernah melihat animasi awal', () => {
    sessionStorage.setItem('siaga-bbm:intro-seen:v1', '1')
    const { container } = render(<IntroSplash />)
    expect(container).toBeEmptyDOMElement()
  })

  it('menunggu data awal sebelum menutup splash', () => {
    vi.useFakeTimers()
    const { rerender } = render(<IntroSplash ready={false} />)

    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByAltText('Logo Tangki Etam')).toBeInTheDocument()

    rerender(<IntroSplash ready />)
    // Total tampil tetap 1,7 detik sejak splash muncul.
    act(() => vi.advanceTimersByTime(699))
    expect(document.querySelector('.intro-splash')).not.toHaveClass('intro-splash--exit')

    act(() => vi.advanceTimersByTime(1))
    expect(document.querySelector('.intro-splash')).toHaveClass('intro-splash--exit')

    act(() => vi.advanceTimersByTime(420))
    expect(screen.queryByAltText('Logo Tangki Etam')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('menutup splash setelah batas tunggu jika data belum siap', () => {
    vi.useFakeTimers()
    render(<IntroSplash ready={false} />)

    act(() => vi.advanceTimersByTime(3600))
    expect(document.querySelector('.intro-splash')).toHaveClass('intro-splash--exit')

    act(() => vi.advanceTimersByTime(420))
    expect(screen.queryByAltText('Logo Tangki Etam')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('bisa dilewati dengan ketukan pengguna', () => {
    vi.useFakeTimers()
    render(<IntroSplash ready={false} />)

    act(() => {
      window.dispatchEvent(new Event('pointerdown'))
    })
    expect(document.querySelector('.intro-splash')).toHaveClass('intro-splash--exit')

    act(() => vi.advanceTimersByTime(420))
    expect(screen.queryByAltText('Logo Tangki Etam')).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})
