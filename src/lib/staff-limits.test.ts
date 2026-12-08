import { beforeEach, describe, expect, it } from 'vitest'
import { STAFF_LIMITS, checkLimit, recordSave } from './staff-limits'

describe('batas petugas', () => {
  beforeEach(() => localStorage.clear())

  it('mengizinkan pembaruan pertama', () => {
    expect(checkLimit('a', 1000).ok).toBe(true)
  })
  it('menerapkan jeda setelah menyimpan', () => {
    recordSave('a', 1000)
    const s = checkLimit('a', 1000 + 60_000)
    expect(s.ok).toBe(false)
    expect(s.reason).toBe('cooldown')
    expect(checkLimit('a', 1000 + STAFF_LIMITS.cooldownMs).ok).toBe(true)
  })
  it('membatasi jumlah pembaruan per jam', () => {
    for (let i = 0; i < STAFF_LIMITS.perHour; i++) recordSave('b', i * STAFF_LIMITS.cooldownMs)
    const now = STAFF_LIMITS.perHour * STAFF_LIMITS.cooldownMs
    expect(checkLimit('b', now).reason).toBe('hour')
  })
})
