import { Link } from 'react-router-dom'
import { NavigationIcon, TrashIcon } from '../../components/icons'
import { StatusPill } from '../../components/StatusPill'
import { MAX_PLAN, usePlan } from '../../hooks/usePlan'
import { useNow } from '../../hooks/useNow'
import type { Station } from '../../lib/backend/types'
import { isStationStale, oldestAgeLabel } from '../../lib/time'
import { useStations } from './useStations'

function best(station: Station) {
  const statuses = station.fuel_stocks.map((fuel) => fuel.status)
  return statuses.includes('tersedia')
    ? 'tersedia'
    : statuses.includes('terbatas')
      ? 'terbatas'
      : statuses.includes('kosong')
        ? 'kosong'
        : 'unknown'
}

function routeForAll(stations: Station[]): string | null {
  const points = stations
    .filter((station) => station.latitude != null && station.longitude != null)
    .map((station) => `${station.latitude},${station.longitude}`)
  if (points.length < 2) return null
  return `https://www.google.com/maps/dir/${points.join('/')}`
}

/**
 * Panel rencana perjalanan bersama. Dipakai di beranda dan halaman detail
 * agar urutan kunjungan, status stok, dan rute bisa diatur dari mana saja.
 */
export function PlanPanel({ compact = false }: { compact?: boolean }) {
  const plan = usePlan()
  const now = useNow(60_000)
  const { data } = useStations()
  const picked = plan.ids
    .map((id) => data?.find((station) => station.id === id))
    .filter((station): station is Station => Boolean(station))

  if (picked.length === 0) return null

  const available = picked.filter((station) => best(station) === 'tersedia').length
  const route = routeForAll(picked)
  const stale = picked.filter((station) => isStationStale(station, now)).length

  return (
    <section
      className={compact ? 'plan plan--compact' : 'plan'}
      aria-label="Rencana perjalanan"
    >
      <div className="plan__head">
        <div>
          <h2>Rencana perjalanan</h2>
          <p className="plan__summary">
            {picked.length} dari {MAX_PLAN} SPBU · {available} stok tersedia
            {stale > 0 ? ` · ${stale} perlu pembaruan` : ''}
          </p>
        </div>
        <div className="plan__head-actions">
          {route && (
            <a
              className="btn btn--secondary btn--sm"
              href={route}
              target="_blank"
              rel="noopener noreferrer"
            >
              <NavigationIcon width={14} height={14} />
              Rute semua
            </a>
          )}
          <button type="button" className="plan__clear" onClick={plan.clear}>
            Kosongkan
          </button>
        </div>
      </div>

      <ol className="plan__list">
        {picked.map((station, index) => (
          <li key={station.id} className="plan__item">
            <span className="plan__n">{String(index + 1).padStart(2, '0')}</span>
            <span className="plan__body">
              <Link to={`/spbu/${station.id}`}>{station.name}</Link>
              <span className="plan__meta">
                {station.district ? `Kec. ${station.district} · ` : ''}
                Pembaruan {oldestAgeLabel(station, now)}
              </span>
            </span>
            <StatusPill status={best(station)} />
            <span className="plan__actions">
              <button
                type="button"
                className="plan__icon-btn"
                onClick={() => plan.move(station.id, 'up')}
                disabled={index === 0}
                aria-label={`Naikkan ${station.name}`}
                title="Naikkan urutan"
              >
                ↑
              </button>
              <button
                type="button"
                className="plan__icon-btn"
                onClick={() => plan.move(station.id, 'down')}
                disabled={index === picked.length - 1}
                aria-label={`Turunkan ${station.name}`}
                title="Turunkan urutan"
              >
                ↓
              </button>
              <a
                className="plan__icon-btn"
                href={
                  station.latitude != null && station.longitude != null
                    ? `https://www.openstreetmap.org/directions?to=${station.latitude}%2C${station.longitude}`
                    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(station.name)}`
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buka rute ke ${station.name}`}
                title="Buka rute"
              >
                <NavigationIcon width={14} height={14} />
              </a>
              <button
                type="button"
                className="plan__icon-btn plan__icon-btn--danger"
                onClick={() => plan.remove(station.id)}
                aria-label={`Hapus ${station.name} dari rencana`}
                title="Hapus dari rencana"
              >
                <TrashIcon width={14} height={14} />
              </button>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
