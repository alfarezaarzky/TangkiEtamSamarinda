import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { IntroSplash } from './IntroSplash'

describe('IntroSplash', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('menampilkan layar pembuka animasi pada kunjungan awal dan dapat dilewati', async () => {
    const user = userEvent.setup()
    render(<IntroSplash />)

    expect(screen.getByAltText('Logo Tangki Etam')).toBeInTheDocument()
    expect(screen.getByText('SPBU PERTAMINA SAMARINDA')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Lewati' }))
    expect(sessionStorage.getItem('siaga-bbm:intro-seen:v1')).toBe('1')
  })

  it('tidak tampil ulang bila sesi sudah pernah melihat animasi awal', () => {
    sessionStorage.setItem('siaga-bbm:intro-seen:v1', '1')
    const { container } = render(<IntroSplash />)
    expect(container).toBeEmptyDOMElement()
  })
})
