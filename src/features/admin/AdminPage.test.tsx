import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AdminPage } from './AdminPage'

function renderAdmin() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** Login akun admin demo. */
async function loginAsAdmin(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText(/Email Admin/), 'admin@tangkietam.id')
  await user.type(screen.getByLabelText(/Kata Sandi/), 'admin123')
  await user.click(screen.getByRole('button', { name: 'Masuk Admin' }))
}

describe('AdminPage', () => {
  it('dapat memfilter SPBU pending dan memverifikasi SPBU', async () => {
    const user = userEvent.setup()
    renderAdmin()

    await loginAsAdmin(user)

    expect(
      await screen.findByText('SPBU COCO Pertamina 61.751.01'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Menunggu Verifikasi/ }))
    expect(await screen.findByText('SPBU Pertamina 64.751.23')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Verifikasi SPBU' }))
    expect(
      await screen.findByText(/SPBU Pertamina 64\.751\.23 telah diverifikasi/),
    ).toBeInTheDocument()
  })

  it('menolak login dengan kredensial salah dan akun petugas', async () => {
    const user = userEvent.setup()
    renderAdmin()

    await user.type(await screen.findByLabelText(/Email Admin/), 'admin@tangkietam.id')
    await user.type(screen.getByLabelText(/Kata Sandi/), 'salah')
    await user.click(screen.getByRole('button', { name: 'Masuk Admin' }))

    expect(await screen.findByText('Email atau kata sandi salah.')).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/Email Admin/))
    await user.type(screen.getByLabelText(/Email Admin/), 'petugas@tangkietam.id')
    await user.clear(screen.getByLabelText(/Kata Sandi/))
    await user.type(screen.getByLabelText(/Kata Sandi/), 'petugas123')
    await user.click(screen.getByRole('button', { name: 'Masuk Admin' }))

    expect(await screen.findByText(/Akun ini bukan admin/)).toBeInTheDocument()
  })

  it('admin dapat membuka editor stok tanpa PIN SPBU', async () => {
    const user = userEvent.setup()
    renderAdmin()

    await loginAsAdmin(user)

    expect(
      await screen.findByText('SPBU COCO Pertamina 61.751.01'),
    ).toBeInTheDocument()

    await user.click(
      screen.getAllByRole('button', { name: /Perbarui stok/ })[0],
    )
    expect(
      await screen.findByRole('heading', { name: 'Perbarui Stok BBM' }),
    ).toBeInTheDocument()
    // Mode admin: tanpa gerbang PIN dan tanpa kartu ganti PIN.
    expect(screen.queryByRole('heading', { name: 'Masukkan PIN' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ganti PIN' })).not.toBeInTheDocument()
  })
})
