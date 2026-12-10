import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Station } from '../../lib/backend/types'
import { StaffConsole } from './StaffConsole'

const station: Station = {
  id: 'station-1',
  name: 'SPBU Samarinda',
  code: null,
  address: 'Jalan Samarinda',
  district: 'Samarinda Kota',
  latitude: null,
  longitude: null,
  operational_hours: '24 Jam',
  queue_level: 'unknown',
  verification_status: 'verified',
  is_active: true,
  note_text: null,
  note_at: null,
  created_at: '2026-12-10T00:00:00.000Z',
  fuel_stocks: [],
}

describe('StaffConsole', () => {
  it('membatasi pengelolaan foto SPBU hanya untuk panel admin', () => {
    const { rerender } = render(
      <StaffConsole station={station} preview={station} canManagePhoto={false} />,
    )
    expect(screen.queryByRole('heading', { name: 'Foto SPBU' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Unggah foto' })).not.toBeInTheDocument()

    rerender(<StaffConsole station={station} preview={station} canManagePhoto />)
    expect(screen.getByRole('heading', { name: 'Foto SPBU' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Unggah foto' })).toBeInTheDocument()
  })
})
