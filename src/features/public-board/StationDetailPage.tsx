import { StationMedia } from '../../components/StationMedia'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../../components/EmptyState'
import { FuelRow } from '../../components/FuelRow'
import { QueueBadge } from '../../components/QueueBadge'
import { PageLoading } from '../../components/Skeleton'
import { StaleBadge } from '../../components/StaleBadge'
import { StatusPill } from '../../components/StatusPill'
import { VerificationBadge } from '../../components/VerificationBadge'
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  HistoryIcon,
  MapPinIcon,
  NavigationIcon,
  PumpIcon,
  ShareIcon,
  StarIcon,
  WhatsAppIcon,
} from '../../components/icons'
import { useFavorites } from '../../hooks/useFavorites'
import { useNow } from '../../hooks/useNow'
import { usePlan } from '../../hooks/usePlan'
import { fuelLabel, QUEUE_LABELS, STATUS_LABELS } from '../../lib/constants'
import { googleMapsUrl } from '../../lib/geo'
import {
  formatDateTimeId,
  isStationStale,
  oldestAgeLabel,
  relativeTimeId,
} from '../../lib/time'
import { useStation, useStationHistory } from './useStations'

export function StationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const now = useNow()
  const { data: station, isPending, isError } = useStation(id)
  const { data: history = [] } = useStationHistory(id, 6)
  const { isFavorite, toggleFavorite } = useFavorites()
  const plan = usePlan()
  const [copied, setCopied] = useState(false)

  if (isPending) {
    return <PageLoading label="Memuat detail SPBU…" />
  }

  if (isError && !station) {
    return (
      <EmptyState
        title="Gagal memuat SPBU"
        text="Periksa koneksi Anda lalu coba lagi."
        action={
          <Link className="btn btn--ghost" to="/">
            Kembali ke daftar
          </Link>
        }
      />
    )
  }

  if (!station) {
    return (
      <EmptyState
        title="SPBU tidak ditemukan"
        text="SPBU mungkin sudah dinonaktifkan atau tautannya salah."
        action={
          <Link className="btn btn--primary" to="/">
            Lihat semua SPBU
          </Link>
        }
      />
    )
  }

  const stale = isStationStale(station, now)
  const favorite = isFavorite(station.id)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  const stockLines = station.fuel_stocks
    .map((stock) => `• ${fuelLabel(stock.fuel_type)}: ${STATUS_LABELS[stock.status]}`)
    .join('\n')

  const shareText = encodeURIComponent(
    `*${station.name}*\n${station.address}\n\nStatus BBM:\n${stockLines}\n\nCek update terbaru di Tangki Etam Samarinda: ${shareUrl}`,
  )
  const whatsappHref = `https://wa.me/?text=${shareText}`

  async function handleShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: station!.name, url: shareUrl })
        return
      } catch {
        // pengguna membatalkan; abaikan
      }
    }
    window.open(whatsappHref, '_blank', 'noopener,noreferrer')
  }

  async function handleCopyLink() {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // abaikan bila clipboard diblokir
    }
  }

  return (
    <article className="detail" aria-labelledby="station-title">
      <Link className="detail__back" to="/">
        <ArrowLeftIcon width={18} height={18} />
        Semua SPBU Samarinda
      </Link>

      <div className="detail__head">
        <div>
          <div className="station-card__submeta" style={{ marginBottom: '0.4rem' }}>
            {station.code && (
              <span className="detail__code">No. SPBU {station.code}</span>
            )}
            {station.district && (
              <span className="meta-chip">
                <MapPinIcon width={12} height={12} />
                Kec. {station.district}
              </span>
            )}
            {station.operational_hours && (
              <span className="meta-chip">{station.operational_hours}</span>
            )}
          </div>
          <h1 id="station-title" className="detail__title">
            {station.name}
          </h1>
          <p className="detail__meta">{station.address}</p>
        </div>

        <div className="detail__actions">
          <button
            type="button"
            className={favorite ? 'btn btn--accent btn--sm' : 'btn btn--ghost btn--sm'}
            onClick={() => toggleFavorite(station.id)}
            aria-pressed={favorite}
          >
            <StarIcon width={16} height={16} filled={favorite} />
            {favorite ? 'Difavoritkan' : 'Favoritkan'}
          </button>
          {(() => {
            const inPlan = plan.has(station.id)
            return (
              <button
                type="button"
                className={inPlan ? 'btn btn--secondary btn--sm' : 'btn btn--ghost btn--sm'}
                onClick={() => (inPlan ? plan.remove(station.id) : plan.add(station.id))}
                disabled={!inPlan && plan.full}
                aria-pressed={inPlan}
              >
                {inPlan ? '✓ Di rencana' : plan.full ? 'Rencana penuh' : '+ Rencana'}
              </button>
            )
          })()}
          <a
            className="btn btn--ghost btn--sm"
            href={googleMapsUrl(station)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <NavigationIcon width={16} height={16} />
            Rute Maps
          </a>
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleCopyLink}>
            {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleShare}>
            <ShareIcon width={16} height={16} />
            Bagikan
          </button>
          <a
            className="btn btn--accent btn--sm"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon width={16} height={16} />
            WhatsApp
          </a>
        </div>
      </div>

      <StationMedia station={station} />

      <div className="detail__card">        {(station.verification_status === 'pending' ||
          stale ||
          station.queue_level !== 'unknown') && (
          <div className="station-card__badges">
            {station.verification_status === 'pending' && <VerificationBadge />}
            {stale && <StaleBadge />}
            {station.queue_level !== 'unknown' && <QueueBadge level={station.queue_level} />}
          </div>
        )}

        <div className="fuel-list">
          {station.fuel_stocks.map((stock) => (
            <FuelRow key={stock.fuel_type} stock={stock} now={now} />
          ))}
        </div>

        {station.note_text && (
          <div className="detail__note">
            <span className="detail__note-label">Catatan petugas</span>
            <p>{station.note_text}</p>
            {station.note_at && (
              <p className="text-muted mono" style={{ marginTop: '0.25rem' }}>
                {formatDateTimeId(station.note_at)}
              </p>
            )}
          </div>
        )}

        <div className="detail__foot">
          <p className="station-card__age">
            Data tertua: {oldestAgeLabel(station, now)}
          </p>
          <Link className="btn btn--ghost btn--sm" to={`/petugas?station=${station.id}`}>
            <PumpIcon width={15} height={15} />
            Petugas? Perbarui stok
          </Link>
        </div>
      </div>

      {history.length > 0 && (
        <section className="detail__history" aria-labelledby="history-title">
          <h2 id="history-title" className="section-title detail__history-title">
            <HistoryIcon width={18} height={18} />
            Riwayat Pembaruan Terbaru
          </h2>
          <ul className="history-list">
            {history.map((entry) => (
              <li className="history-item" key={entry.id}>
                <div className="history-item__top">
                  <span className="mono history-item__time">
                    {relativeTimeId(entry.created_at, now)} ({formatDateTimeId(entry.created_at)})
                  </span>
                  {entry.queue_level !== 'unknown' && (
                    <span className="meta-chip">{QUEUE_LABELS[entry.queue_level]}</span>
                  )}
                </div>
                <div className="history-item__changes">
                  {entry.changes.map((change) => (
                    <span className="history-change" key={`${entry.id}-${change.fuel_type}`}>
                      <span>{fuelLabel(change.fuel_type)}:</span>
                      <StatusPill status={change.status} />
                    </span>
                  ))}
                </div>
                {entry.note && <p className="history-item__note">“{entry.note}”</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
