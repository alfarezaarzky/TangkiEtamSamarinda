import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMockBackend } from './mock-backend'
import type { Backend, PinResult } from './types'

const STATION_A = '11111111-1111-4111-8111-111111111111'
const STATION_PENDING = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
const PIN_DEMO = '1111'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
  }
}

function expectFailure(result: PinResult, error: string) {
  expect(result.ok).toBe(false)
  if (result.ok) throw new Error('expected failure')
  expect(result.error).toBe(error)
  return result
}

describe('mock backend Samarinda', () => {
  let backend: Backend

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-07T12:00:00.000Z'))
    backend = createMockBackend({
      storage: memoryStorage(),
      latencyMs: 0,
      broadcast: false,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mengembalikan 11 SPBU Samarinda aktif terurut berdasarkan nama', async () => {
    const stations = await backend.listStations()
    expect(stations).toHaveLength(11)
    expect(stations.some((s) => s.code === '61.751.01')).toBe(true)
    expect(stations.some((s) => s.district === 'Samarinda Ulu')).toBe(true)
    // SPBU Jl. D.I. Panjaitan (64.751.01) dihapus dari data.
    expect(stations.some((s) => s.code === '64.751.01')).toBe(false)
    const names = stations.map((station) => station.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'id')))
  })

  it('mengunci SPBU setelah lima percobaan PIN salah', async () => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const result = await backend.verifyStationPin(STATION_A, '0000')
      expectFailure(result, 'PIN_INVALID')
    }

    const fifth = await backend.verifyStationPin(STATION_A, '0000')
    const locked = expectFailure(fifth, 'PIN_LOCKED')
    expect(locked.attempts_left).toBe(0)
    expect(locked.locked_until).toBeTruthy()

    const correctWhileLocked = await backend.verifyStationPin(STATION_A, PIN_DEMO)
    expectFailure(correctWhileLocked, 'PIN_LOCKED')

    vi.setSystemTime(new Date('2026-12-07T12:16:00.000Z'))
    const afterLock = await backend.verifyStationPin(STATION_A, PIN_DEMO)
    expect(afterLock.ok).toBe(true)
  })

  it('menolak registrasi dengan PIN yang bukan 4 digit', async () => {
    await expect(
      backend.registerStation({
        name: 'SPBU Baru',
        address: 'Jl. Baru No. 1, Samarinda',
        code: '',
        pin: '12',
      }),
    ).rejects.toThrow('PIN_FORMAT')
  })

  it('tidak mengubah data bila PIN salah saat update stok', async () => {
    const before = await backend.getStation(STATION_A)
    const beforeSolar = before?.fuel_stocks.find((item) => item.fuel_type === 'solar')

    const result = await backend.updateStock({
      stationId: STATION_A,
      pin: '0000',
      staffName: 'Sari',
      note: 'Tidak boleh tersimpan',
      items: [{ fuel_type: 'solar', status: 'tersedia' }],
    })
    expect(result.ok).toBe(false)

    const after = await backend.getStation(STATION_A)
    const afterSolar = after?.fuel_stocks.find((item) => item.fuel_type === 'solar')
    expect(afterSolar?.status).toBe(beforeSolar?.status)
    expect(after?.note_text).toBe(before?.note_text)
  })

  it('menolak simpan tanpa satu pun status BBM', async () => {
    await expect(
      backend.updateStock({
        stationId: STATION_A,
        pin: PIN_DEMO,
        staffName: 'Sari',
        note: '',
        items: [],
      }),
    ).rejects.toThrow('NO_ITEMS')
  })

  it('menyimpan status, antrean, catatan, dan riwayat publik tanpa membocorkan nama petugas', async () => {
    const result = await backend.updateStock({
      stationId: STATION_A,
      pin: PIN_DEMO,
      staffName: 'Sari',
      note: '  Uji pembaruan  ',
      queueLevel: 'padat',
      items: [
        { fuel_type: 'solar', status: 'tersedia' },
        { fuel_type: 'dexlite', status: 'terbatas' },
      ],
    })

    expect(result).toEqual({ ok: true, updated: 2 })

    const station = await backend.getStation(STATION_A)
    const solar = station?.fuel_stocks.find((item) => item.fuel_type === 'solar')
    const dexlite = station?.fuel_stocks.find((item) => item.fuel_type === 'dexlite')
    expect(solar?.status).toBe('tersedia')
    expect(dexlite?.status).toBe('terbatas')
    expect(station?.note_text).toBe('Uji pembaruan')
    expect(station?.queue_level).toBe('padat')

    const history = await backend.getStationHistory(STATION_A, 5)
    expect(history.length).toBeGreaterThan(0)
    expect(history[0].note).toBe('Uji pembaruan')
    expect('staff_name' in history[0]).toBe(false)
  })

  it('mengizinkan petugas mengganti PIN dengan PIN lama yang valid', async () => {
    const changeRes = await backend.changeStationPin(STATION_A, PIN_DEMO, '5678')
    expect(changeRes.ok).toBe(true)

    const oldPin = await backend.verifyStationPin(STATION_A, PIN_DEMO)
    expectFailure(oldPin, 'PIN_INVALID')

    const newPin = await backend.verifyStationPin(STATION_A, '5678')
    expect(newPin.ok).toBe(true)
  })

  it('mendukung operasi admin: verifikasi, nonaktifkan, dan reset PIN', async () => {
    await backend.adminSetVerification(STATION_PENDING, 'verified')
    const verified = await backend.getStation(STATION_PENDING)
    expect(verified?.verification_status).toBe('verified')

    await backend.adminSetActive(STATION_PENDING, false)
    const hidden = await backend.getStation(STATION_PENDING)
    expect(hidden).toBeNull()

    await backend.adminSetActive(STATION_PENDING, true)
    await backend.adminResetPin(STATION_PENDING, '9999')
    const check = await backend.verifyStationPin(STATION_PENDING, '9999')
    expect(check.ok).toBe(true)
  })

  it('memvalidasi login dan peran akun demo', async () => {
    const admin = await backend.login({
      email: 'admin@tangkietam.id',
      password: 'admin123',
    })
    expect(admin).toMatchObject({ role: 'admin', email: 'admin@tangkietam.id' })
    expect(admin?.stationIds).toEqual([])

    const staff = await backend.login({
      email: 'petugas@tangkietam.id',
      password: 'petugas123',
    })
    expect(staff).toMatchObject({ role: 'staff', email: 'petugas@tangkietam.id' })
    expect(staff?.stationIds).toContain(STATION_A)

    const wrong = await backend.login({
      email: 'admin@tangkietam.id',
      password: 'salah',
    })
    expect(wrong).toBeNull()
  })

  it('admin memperbarui stok tanpa PIN SPBU', async () => {
    const result = await backend.adminUpdateStock({
      stationId: STATION_A,
      staffName: 'Admin Demo',
      note: 'Koreksi admin',
      items: [{ fuel_type: 'pertamax', status: 'kosong' }],
    })
    expect(result).toEqual({ ok: true, updated: 1 })

    const station = await backend.getStation(STATION_A)
    const pertamax = station?.fuel_stocks.find((item) => item.fuel_type === 'pertamax')
    expect(pertamax?.status).toBe('kosong')
  })
})
