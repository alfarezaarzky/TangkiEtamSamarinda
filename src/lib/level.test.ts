import { describe, expect, it } from 'vitest'
import { levelFromStatus, statusFromLevel } from './level'

describe('statusFromLevel', () => {
  it('menentukan status dari ambang indikator', () => {
    expect(statusFromLevel(0)).toBe('kosong')
    expect(statusFromLevel(5)).toBe('kosong')
    expect(statusFromLevel(6)).toBe('terbatas')
    expect(statusFromLevel(39)).toBe('terbatas')
    expect(statusFromLevel(40)).toBe('tersedia')
    expect(statusFromLevel(100)).toBe('tersedia')
  })
  it('nilai awal dari status konsisten dengan ambang', () => {
    for (const s of ['tersedia', 'terbatas', 'kosong'] as const) {
      expect(statusFromLevel(levelFromStatus(s))).toBe(s)
    }
  })
})
