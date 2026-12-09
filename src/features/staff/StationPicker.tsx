import { useMemo, useState } from 'react'
import { EmptyState } from '../../components/EmptyState'
import { SearchInput } from '../../components/SearchInput'
import { ChevronRightIcon } from '../../components/icons'
import { useNow } from '../../hooks/useNow'
import type { AuthUser, Station } from '../../lib/backend/types'
import { FUEL_TYPES } from '../../lib/constants'
import { isStationStale, oldestAgeLabel } from '../../lib/time'
import { filterStations } from '../public-board/filterStations'

interface StationPickerProps {
  /** Daftar SPBU yang bisa diperbarui petugas ini (semua SPBU aktif). */
  stations: Station[]
  user: AuthUser
  onSelect: (station: Station) => void
  onSwitchAccount: () => void
}

type PickerOrder = 'needs' | 'name'

export function StationPicker({
  stations,
  user,
  onSelect,
  onSwitchAccount,
}: StationPickerProps) {
  const now = useNow(30_000)
  const [query, setQuery] = useState('')
  const [district, setDistrict] = useState('all')
  const [onlyNeedsUpdate, setOnlyNeedsUpdate] = useState(false)
  const [order, setOrder] = useState<PickerOrder>('needs')

  const districts = useMemo(() => {
    const unique = new Set<string>()
    for (const station of stations) {
      if (station.district) unique.add(station.district)
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'))
  }, [stations])

  const needsUpdate = stations.filter((station) =>
    isStationStale(station, now),
  ).length
  const verified = stations.filter(
    (station) => station.verification_status === 'verified',
  ).length

  const filtered = useMemo(() => {
    const base = filterStations(stations, { query, district })
    const scoped = onlyNeedsUpdate
      ? base.filter((station) => isStationStale(station, now))
      : base
    return [...scoped].sort((a, b) => {
      if (order === 'needs') {
        const diff = Number(isStationStale(b, now)) - Number(isStationStale(a, now))
        if (diff !== 0) return diff
      }
      return a.name.localeCompare(b.name, 'id')
    })
  }, [stations, query, district, onlyNeedsUpdate, order, now])

  return (
    <div className="staff-panel staff-panel--picker">
      <header className="picker-head">
        <div>
          <span className="city-pill">Konsol Petugas</span>
          <h1 className="staff-panel__title">Pilih SPBU yang Anda pantau</h1>
          <p className="staff-panel__desc">
            Pilih SPBU, lalu masukkan PIN SPBU. Data stok yang Anda perbarui
            langsung tampil di papan publik Samarinda.
          </p>
        </div>
        <dl className="picker-stats">
          <div className="picker-stat">
            <dt>SPBU aktif</dt>
            <dd>{stations.length}</dd>
          </div>
          <div className="picker-stat picker-stat--warn">
            <dt>Perlu pembaruan</dt>
            <dd>{needsUpdate}</dd>
          </div>
          <div className="picker-stat">
            <dt>Terverifikasi</dt>
            <dd>{verified}</dd>
          </div>
        </dl>
      </header>

      <div className="picker-toolbar">
        <SearchInput
          value={query}
          onChange={setQuery}
          label="Cari SPBU Anda"
          placeholder="Nama, alamat, atau nomor 64.751"
        />
        <select
          aria-label="Kecamatan SPBU"
          className="select-compact"
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
        >
          <option value="all">Semua kecamatan</option>
          {districts.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Urutkan SPBU"
          className="select-compact"
          value={order}
          onChange={(event) => setOrder(event.target.value as PickerOrder)}
        >
          <option value="needs">Perlu pembaruan dulu</option>
          <option value="name">Nama SPBU</option>
        </select>
        <button
          type="button"
          className={
            onlyNeedsUpdate
              ? 'filter-chip filter-chip--active'
              : 'filter-chip'
          }
          aria-pressed={onlyNeedsUpdate}
          onClick={() => setOnlyNeedsUpdate((prev) => !prev)}
        >
          Hanya perlu pembaruan ({needsUpdate})
        </button>
      </div>

      <div className="mt-4">
        {filtered.length === 0 ? (
          <EmptyState
            title={
              stations.length === 0
                ? 'Belum ada SPBU aktif'
                : 'SPBU tidak ditemukan'
            }
            text={
              stations.length === 0
                ? 'Belum ada SPBU aktif untuk diperbarui. Coba beberapa saat lagi.'
                : 'Coba kata kunci lain, ubah kecamatan, atau matikan filter pembaruan.'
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
            {filtered.map((station, index) => {
              const stale = isStationStale(station, now)
              return (
                <button
                  type="button"
                  className={
                    stale ? 'picker-item picker-item--warn' : 'picker-item'
                  }
                  key={station.id}
                  onClick={() => onSelect(station)}
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <span className="picker-item__body">
                    <span className="picker-item__top">
                      <span className="picker-item__name">{station.name}</span>
                      {station.code && (
                        <span className="picker-item__code">{station.code}</span>
                      )}
                    </span>
                    <span className="picker-item__meta">
                      {station.district ? `Kec. ${station.district} · ` : ''}
                      {station.address}
                    </span>
                    <span className="picker-item__fuels" aria-label="Status BBM">
                      {FUEL_TYPES.map((fuel) => {
                        const stock = station.fuel_stocks.find(
                          (item) => item.fuel_type === fuel.key,
                        )
                        const status = stock?.status ?? 'unknown'
                        return (
                          <span
                            key={fuel.key}
                            className={`picker-fuel picker-fuel--${status}`}
                          >
                            <span className="picker-fuel__dot" aria-hidden="true" />
                            {fuel.label}
                          </span>
                        )
                      })}
                    </span>
                    <span className="picker-item__tags">
                      <span className="meta-chip">
                        {station.verification_status === 'pending'
                          ? 'Menunggu verifikasi admin'
                          : 'Terverifikasi'}
                      </span>
                      <span
                        className={
                          stale ? 'meta-chip meta-chip--warn' : 'meta-chip'
                        }
                      >
                        {stale
                          ? `Perlu pembaruan · ${oldestAgeLabel(station, now)}`
                          : `Terakhir diperbarui ${oldestAgeLabel(station, now)}`}
                      </span>
                    </span>
                  </span>
                  <ChevronRightIcon
                    className="picker-item__chevron"
                    width={18}
                    height={18}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>

      <p className="staff-panel__desc staff-panel__account">
        Masuk sebagai <strong>{user.name}</strong> · {user.email}
      </p>
    </div>
  )
}
