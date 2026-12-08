import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { StaffPage } from './StaffPage'

function renderStaff() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <StaffPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** Login akun petugas demo, lalu tunggu daftar SPBU tertugas muncul. */
async function loginAsStaff(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText(/Email Petugas/), 'petugas@tangkietam.id')
  await user.type(screen.getByLabelText(/Kata Sandi/), 'petugas123')
  await user.click(screen.getByRole('button', { name: 'Masuk' }))
}

describe('StaffPage', () => {
  it('alur petugas: login, pilih SPBU tertugas, verifikasi PIN, simpan stok, dan ganti PIN', async () => {
    const user = userEvent.setup()
    renderStaff()

    await loginAsStaff(user)

    const stationButton = await screen.findByRole('button', {
      name: /SPBU COCO Pertamina 61\.751\.01/,
    })
    await user.click(stationButton)

    expect(
      await screen.findByRole('heading', { name: 'Masukkan PIN' }),
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText(/PIN SPBU/), '1111')
    await user.click(screen.getByRole('button', { name: 'Verifikasi PIN' }))

    expect(
      await screen.findByRole('heading', { name: 'Perbarui Stok BBM' }),
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Nama petugas/), 'Sari')
    await user.click(screen.getByRole('button', { name: 'Tandai semua tersedia' }))
    await user.click(screen.getByRole('button', { name: 'Simpan' }))

    expect(await screen.findByText('Tersimpan')).toBeInTheDocument()

    // Uji ganti PIN
    await user.click(screen.getByRole('button', { name: 'Ganti PIN' }))
    await user.type(screen.getByLabelText(/^PIN baru/), '2468')
    await user.type(screen.getByLabelText(/^Ulangi PIN baru/), '2468')
    await user.click(screen.getByRole('button', { name: 'Simpan PIN Baru' }))

    expect(await screen.findByText('PIN diperbarui')).toBeInTheDocument()
  })

  it('menampilkan pesan PIN salah', async () => {
    const user = userEvent.setup()
    renderStaff()

    await loginAsStaff(user)

    const stationButton = await screen.findByRole('button', {
      name: /SPBU COCO Pertamina 61\.751\.01/,
    })
    await user.click(stationButton)

    await screen.findByRole('heading', { name: 'Masukkan PIN' })
    await user.type(screen.getByLabelText(/PIN SPBU/), '0000')
    await user.click(screen.getByRole('button', { name: 'Verifikasi PIN' }))

    expect(await screen.findByText(/sisa 4 percobaan/)).toBeInTheDocument()
  })

  it('menolak login dengan kata sandi salah dan menolak akun admin', async () => {
    const user = userEvent.setup()
    renderStaff()

    await user.type(await screen.findByLabelText(/Email Petugas/), 'petugas@tangkietam.id')
    await user.type(screen.getByLabelText(/Kata Sandi/), 'salah123')
    await user.click(screen.getByRole('button', { name: 'Masuk' }))

    expect(await screen.findByText('Email atau kata sandi salah.')).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/Email Petugas/))
    await user.type(screen.getByLabelText(/Email Petugas/), 'admin@tangkietam.id')
    await user.clear(screen.getByLabelText(/Kata Sandi/))
    await user.type(screen.getByLabelText(/Kata Sandi/), 'admin123')
    await user.click(screen.getByRole('button', { name: 'Masuk' }))

    expect(await screen.findByText(/Akun ini bukan akun petugas/)).toBeInTheDocument()
  })

  it('petugas dapat memperbarui stok di semua SPBU aktif, tanpa akses daftar/tambah', async () => {
    const user = userEvent.setup()
    renderStaff()

    await loginAsStaff(user)

    await screen.findByRole('button', { name: /SPBU COCO Pertamina 61\.751\.01/ })
    // Semua SPBU aktif boleh dipilih petugas (lintas lokasi).
    expect(
      screen.getByRole('button', { name: /SPBU Pertamina 64\.751\.03/ }),
    ).toBeInTheDocument()
    // Tetapi tidak ada jalur mendaftarkan SPBU baru dari panel petugas.
    expect(screen.queryByText(/Daftarkan SPBU/)).not.toBeInTheDocument()
  })
})
