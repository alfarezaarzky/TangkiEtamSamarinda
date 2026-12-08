import { useMemo, useState } from 'react'
import { EmptyState } from '../../components/EmptyState'
import { SearchInput } from '../../components/SearchInput'
import { ChevronRightIcon } from '../../components/icons'
import { useNow } from '../../hooks/useNow'
import type { AuthUser, Station } from '../../lib/backend/types'
import { isStationStale, oldestAgeLabel } from '../../lib/time'
import { filterStations } from '../public-board/filterStations'

interface StationPickerProps {
  /** Daftar SPBU yang bisa diperbarui petugas ini (semua SPBU aktif). */
  stations: Station[]
  user: AuthUser
  onSelect: (station: Station) => void
  onSwitchAccount: () => void
}

export function StationPicker({
  stations,
  user,
  onSelect,
  onSwitchAccount,
}: StationPickerProps) {
  const now = useNow()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => filterStations(stations, query), [stations, query])

  return (
    <div className="staff-panel">
      <h1 className="staff-panel__title">Panel Petugas</h1>
      <p className="staff-panel__desc">
        Perbarui stok di salah satu dari {stations.length} SPBU aktif se-Samarinda.
        Pilih SPBU, lalu masukkan PIN SPBU.
      </p>

      <SearchInput
        value={query}
        onChange={setQuery}
        label="Cari SPBU Anda"
        placeholder="Nama, alamat, atau nomor 64.751"
      />

      <div className="mt-4">
        {filtered.length === 0 ? (
          <EmptyState
              title={stations.length === 0 ? 'Belum ada SPBU aktif' : 'SPBU tidak ditemukan'}
              text={
                stations.length === 0
                  ? 'Belum ada SPBU aktif untuk diperbarui. Coba beberapa saat lagi.'
                  : 'Coba kata kunci lain.'
              }
            action={
              stations.length === 0 ? (
                <button type="button" className="btn btn--ghost" onClick={onSwitchAccount}>
                  Ganti akun
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="station-picker">
            {filtered.map((station) => {
              const stale = isStationStale(station, now)
              return (
                <button
                  type="button"
                  className="picker-item"
                  key={station.id}
                  onClick={() => onSelect(station)}
                >
                  <span className="picker-item__body">
                    <span className="picker-item__name">{station.name}</span>
                    <span className="picker-item__meta">
                      {station.code ? `No. ${station.code} · ` : ''}
                      {station.district ? `Kec. ${station.district} · ` : ''}
                      {station.address}
                    </span>
                    <span className="picker-item__tags">
                      <span className="meta-chip">
                        {station.verification_status === 'pending'
                          ? 'Menunggu verifikasi admin'
                          : 'Terverifikasi'}
                      </span>
                      <span className={stale ? 'meta-chip meta-chip--warn' : 'meta-chip'}>
                        {stale
                          ? `Perlu update (${oldestAgeLabel(station, now)})`
                          : `Update: ${oldestAgeLabel(station, now)}`}
                      </span>
                    </span>
                  </span>
                  <ChevronRightIcon className="picker-item__chevron" width={18} height={18} />
                </button>
              )
            })}
          </div>
        )}
      </div>

      <p className="staff-panel__desc" style={{ textAlign: 'center' }}>
        Akun: <strong>{user.email}</strong>
      </p>
    </div>
  )
}
