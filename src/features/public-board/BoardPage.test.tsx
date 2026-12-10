import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { BoardPage } from './BoardPage'

function renderBoard(viewMode?: 'list' | 'map') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BoardPage viewMode={viewMode} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('BoardPage', () => {
  it('menampilkan daftar SPBU Samarinda lalu menyaring berdasarkan pencarian dan kecamatan', async () => {
    const user = userEvent.setup()
    renderBoard()

    expect(
      await screen.findByText('SPBU COCO Pertamina 61.751.01'),
    ).toBeInTheDocument()
    expect(screen.getByText('SPBU Pertamina 64.751.03')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Cari SPBU'), 'juanda')

    expect(await screen.findByText('SPBU Pertamina 64.751.03')).toBeInTheDocument()
    expect(
      screen.queryByText('SPBU COCO Pertamina 61.751.01'),
    ).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('Cari SPBU'))
    await user.selectOptions(screen.getByLabelText('Kecamatan'), 'Sambutan')
    expect(await screen.findByText('SPBU Pertamina 64.751.11')).toBeInTheDocument()
    expect(
      screen.queryByText('SPBU Pertamina 64.751.03'),
    ).not.toBeInTheDocument()
  })

  it('dapat beralih ke tampilan Peta Samarinda', async () => {
    const user = userEvent.setup()
    renderBoard()

    await screen.findByText('SPBU COCO Pertamina 61.751.01')
    await user.click(screen.getByRole('button', { name: 'Peta' }))

    expect(
      await screen.findByText('Peta Persebaran SPBU Kota Samarinda'),
    ).toBeInTheDocument()
  })

  it('menampilkan tampilan peta yang dikontrol oleh halaman induk', async () => {
    renderBoard('map')

    expect(
      await screen.findByText('Peta Persebaran SPBU Kota Samarinda'),
    ).toBeInTheDocument()
  })

  it('menampilkan pesan tidak ditemukan untuk kata kunci tanpa hasil', async () => {
    const user = userEvent.setup()
    renderBoard()

    await screen.findByText('SPBU COCO Pertamina 61.751.01')
    await user.type(screen.getByLabelText('Cari SPBU'), 'zzz-tidak-ada')

    expect(await screen.findByText('Tidak ditemukan')).toBeInTheDocument()
  })
})
