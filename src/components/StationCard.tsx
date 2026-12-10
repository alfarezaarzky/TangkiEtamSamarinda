import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Station } from '../lib/backend/types'
import { formatDistanceKm, googleMapsUrl } from '../lib/geo'
import { usePlan } from '../hooks/usePlan'
import { isStationStale, oldestAgeLabel } from '../lib/time'
import { FuelRow } from './FuelRow'
import {
  ChevronRightIcon,
  MapPinIcon,
  NavigationIcon,
  PlusIcon,
  StarIcon,
} from './icons'
import { QueueBadge } from './QueueBadge'
import { StaleBadge } from './StaleBadge'
import { VerificationBadge } from './VerificationBadge'

interface StationCardProps {
  station: Station
  now: number
  index?: number
  distanceKm?: number | null
  isFavorite?: boolean
  onToggleFavorite?: (stationId: string) => void
}

export function StationCard({
  station,
  now,
  index = 0,
  distanceKm = null,
  isFavorite = false,
  onToggleFavorite,
}: StationCardProps) {
  const stale = isStationStale(station, now)
  const isPending = station.verification_status === 'pending'
  const distanceLabel = formatDistanceKm(distanceKm)
  const is24Hours = (station.operational_hours ?? '').toLowerCase().includes('24')
  const plan = usePlan()
  const inPlan = plan.has(station.id)

  const cardStyle = {
    '--card-index': Math.min(index, 10),
  } as CSSProperties

  return (
    <article
      className={
        stale
          ? 'station-card station-card--stale'
          : 'station-card'
      }
      style={cardStyle}
    >
      <div className="station-card__body">
        <div className="station-card__identity">
          <div className="station-card__head">
            <div className="station-card__title-wrap">
              <div className="station-card__top-tags">
                {station.code && (
                  <span className="station-card__code">{station.code}</span>
                )}
                {station.district && (
                  <span className="station-card__district">
                    <MapPinIcon width={11} height={11} />
                    {station.district}
                  </span>
                )}
                {station.operational_hours && (
                  <span
                    className={
                      is24Hours
                        ? 'station-card__hours station-card__hours--24'
                        : 'station-card__hours'
                    }
                  >
                    {station.operational_hours}
                  </span>
                )}
                {distanceLabel && (
                  <span className="station-card__distance">~{distanceLabel}</span>
                )}
              </div>
              <h2 className="station-card__name">
                <Link to={`/spbu/${station.id}`}>{station.name}</Link>
              </h2>
            </div>

            {onToggleFavorite && (
              <button
                type="button"
                className={isFavorite ? 'fav-btn fav-btn--active' : 'fav-btn'}
                aria-label={
                  isFavorite
                    ? `Hapus ${station.name} dari favorit`
                    : `Simpan ${station.name} ke favorit`
                }
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(station.id)}
                title={isFavorite ? 'Hapus dari favorit' : 'Simpan sebagai SPBU favorit'}
              >
                <StarIcon width={16} height={16} filled={isFavorite} />
              </button>
            )}
          </div>

          {(isPending || stale || station.queue_level !== 'unknown') && (
            <div className="station-card__badges">
              {isPending && <VerificationBadge />}
              {stale && <StaleBadge />}
              {station.queue_level !== 'unknown' && (
                <QueueBadge level={station.queue_level} />
              )}
            </div>
          )}

          {station.note_text && (
            <section className="station-card__section" aria-label="Catatan petugas">
              <span className="station-card__section-label">Catatan petugas</span>
              <div className="station-card__note">{station.note_text}</div>
            </section>
          )}
        </div>

        <section className="station-card__section" aria-label="Status BBM">
          <span className="station-card__section-label">Status BBM</span>
          <div className="fuel-list">
            {station.fuel_stocks.map((stock) => (
              <FuelRow key={stock.fuel_type} stock={stock} now={now} />
            ))}
          </div>
        </section>
      </div>

      <div className="station-card__foot">
        <span className="station-card__age">{oldestAgeLabel(station, now)}</span>
        <div className="station-card__actions">
          <button
            type="button"
            className={inPlan ? 'station-card__plan-btn station-card__plan-btn--in' : 'station-card__plan-btn'}
            onClick={() => (inPlan ? plan.remove(station.id) : plan.add(station.id))}
            disabled={!inPlan && plan.full}
            aria-pressed={inPlan}
            aria-label={
              inPlan
                ? `Hapus ${station.name} dari rencana perjalanan`
                : `Tambahkan ${station.name} ke rencana perjalanan`
            }
            title={inPlan ? 'Hapus dari rencana perjalanan' : plan.full ? 'Rencana penuh (maks. 5)' : 'Tambahkan ke rencana perjalanan'}
          >
            <PlusIcon width={13} height={13} />
            {inPlan ? 'Di rencana' : plan.full ? 'Penuh' : 'Rencana'}
          </button>
          <a
            className="station-card__map-link"
            href={googleMapsUrl(station)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka rute Google Maps untuk ${station.name}`}
            title="Buka rute di Google Maps"
          >
            <NavigationIcon width={13} height={13} />
            Rute
          </a>
          <Link className="station-card__link" to={`/spbu/${station.id}`}>
            Detail
            <ChevronRightIcon width={15} height={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
