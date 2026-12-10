import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Station } from '../lib/backend/types'
import {
  FUEL_TYPES,
  fuelLabel,
  STATUS_LABELS,
  type FuelStatus,
  type FuelType,
} from '../lib/constants'
import {
  formatDistanceKm,
  getStationDistanceKm,
  googleMapsUrl,
  projectToSamarindaMap,
  type Coordinates,
} from '../lib/geo'
import { isStationStale, oldestAgeLabel } from '../lib/time'
import { QueueBadge } from './QueueBadge'
import { StatusPill } from './StatusPill'
import { ChevronRightIcon, NavigationIcon } from './icons'

interface SamarindaMapProps {
  stations: Station[]
  fuelFilter: 'all' | FuelType
  userCoords: Coordinates | null
  now: number
}

function getStationPinStatus(
  station: Station,
  fuelFilter: 'all' | FuelType,
): FuelStatus {
  if (fuelFilter !== 'all') {
    return (
      station.fuel_stocks.find((stock) => stock.fuel_type === fuelFilter)?.status ??
      'unknown'
    )
  }
  const hasAvailable = station.fuel_stocks.some((s) => s.status === 'tersedia')
  if (hasAvailable) return 'tersedia'
  const hasLimited = station.fuel_stocks.some((s) => s.status === 'terbatas')
  if (hasLimited) return 'terbatas'
  const hasEmpty = station.fuel_stocks.some((s) => s.status === 'kosong')
  if (hasEmpty) return 'kosong'
  return 'unknown'
}

const DISTRICT_LABELS: Array<{ label: string; lat: number; lng: number }> = [
  { label: 'Samarinda Utara / Sempaja', lat: -0.445, lng: 117.152 },
  { label: 'Samarinda Ulu', lat: -0.481, lng: 117.122 },
  { label: 'Sungai Pinang', lat: -0.474, lng: 117.177 },
  { label: 'Samarinda Kota', lat: -0.498, lng: 117.151 },
  { label: 'Samarinda Ilir', lat: -0.493, lng: 117.178 },
  { label: 'Sungai Kunjang', lat: -0.522, lng: 117.105 },
  { label: 'Sambutan', lat: -0.524, lng: 117.185 },
  { label: 'Samarinda Seberang', lat: -0.531, lng: 117.145 },
  { label: 'Loa Janan Ilir', lat: -0.564, lng: 117.123 },
]

export function SamarindaMap({
  stations,
  fuelFilter,
  userCoords,
  now,
}: SamarindaMapProps) {
  const mappable = useMemo(
    () =>
      stations.filter(
        (station) => station.latitude !== null && station.longitude !== null,
      ),
    [stations],
  )

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const activeStation = useMemo(() => {
    if (mappable.length === 0) return null
    return mappable.find((item) => item.id === selectedId) ?? mappable[0]
  }, [mappable, selectedId])

  const userPos = useMemo(() => {
    if (!userCoords) return null
    return projectToSamarindaMap(userCoords.latitude, userCoords.longitude)
  }, [userCoords])

  const activeDistance = activeStation
    ? formatDistanceKm(getStationDistanceKm(activeStation, userCoords))
    : null

  return (
    <div className="samarinda-map">
      <div className="samarinda-map__canvas-wrap">
        <div className="samarinda-map__header">
          <span className="samarinda-map__title">
            Peta Persebaran SPBU Kota Samarinda
          </span>
          <span className="samarinda-map__subtitle">
            {fuelFilter === 'all'
              ? 'Warna pin mengikuti ketersediaan BBM terbaik di SPBU'
              : `Warna pin untuk status ${fuelLabel(fuelFilter)}`}
          </span>
        </div>

        <div className="samarinda-map__stage">
          <svg
            viewBox="0 0 800 520"
            className="samarinda-map__svg"
            role="img"
            aria-label="Peta skematis Sungai Mahakam dan titik lokasi SPBU Pertamina di Kota Samarinda"
          >
            {/* Latar area daratan */}
            <rect x="0" y="0" width="800" height="520" fill="var(--surface)" />

            {/* Grid koordinat halus */}
            <g stroke="var(--outline-variant)" strokeWidth="1">
              <line x1="0" y1="130" x2="800" y2="130" />
              <line x1="0" y1="260" x2="800" y2="260" />
              <line x1="0" y1="390" x2="800" y2="390" />
              <line x1="200" y1="0" x2="200" y2="520" />
              <line x1="400" y1="0" x2="400" y2="520" />
              <line x1="600" y1="0" x2="600" y2="520" />
            </g>

            {/* Koridor jalan utama Samarinda (skematis) */}
            <g stroke="var(--surface-container-high)" strokeWidth="4" fill="none" strokeLinecap="round">
              {/* Koridor utara: AW Syahranie - PM Noor - DI Panjaitan */}
              <path d="M 240 165 L 400 115 L 545 100 L 580 185" />
              {/* Koridor Juanda - Kesuma Bangsa - Urip Sumoharjo */}
              <path d="M 265 215 L 430 260 L 540 240 L 635 315" />
              {/* Koridor Teuku Umar - Slamet Riyadi - Mas Mansyur */}
              <path d="M 165 380 L 220 305 L 335 355" />
              {/* Koridor Seberang - APT Pranoto - HM Rifaddin */}
              <path d="M 350 325 L 300 400 L 230 465" />
            </g>

            {/* Sungai Mahakam */}
            <path
              d="M 110 495 C 155 430, 175 380, 235 370 C 295 360, 320 330, 385 312 C 455 295, 505 292, 575 335 C 645 378, 705 405, 785 435"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="26"
              strokeLinecap="round"
              opacity="0.28"
            />
            <path
              d="M 110 495 C 155 430, 175 380, 235 370 C 295 360, 320 330, 385 312 C 455 295, 505 292, 575 335 C 645 378, 705 405, 785 435"
              fill="none"
              stroke="var(--primary-container)"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Jembatan utama */}
            <g stroke="var(--on-surface-variant)" strokeWidth="3.5" strokeLinecap="round">
              {/* Jembatan Mahulu */}
              <line x1="175" y1="365" x2="205" y2="410" />
              {/* Jembatan Mahakam / Kembar */}
              <line x1="340" y1="312" x2="368" y2="352" />
              {/* Jembatan Mahkota II / Achmad Amins */}
              <line x1="590" y1="322" x2="565" y2="365" />
            </g>

            <text
              x="462"
              y="328"
              fontSize="11"
              fontWeight="600"
              fill="var(--tone-blue)"
              fontFamily="var(--font-body)"
            >
              Sungai Mahakam
            </text>

            {/* Label wilayah kecamatan */}
            {DISTRICT_LABELS.map((item) => {
              const pos = projectToSamarindaMap(item.lat, item.lng)
              return (
                <text
                  key={item.label}
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--on-surface-variant)"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  {item.label}
                </text>
              )
            })}

            {/* Posisi pengguna jika GPS aktif */}
            {userPos && (
              <g transform={`translate(${userPos.x}, ${userPos.y})`}>
                <circle r="14" fill="var(--primary)" opacity="0.2" />
                <circle r="6" fill="var(--primary)" stroke="var(--surface)" strokeWidth="2" />
              </g>
            )}
          </svg>

          {/* Pin interaktif HTML di atas kanvas agar aksesibel dengan keyboard & screen reader */}
          <div className="samarinda-map__pins">
            {mappable.map((station) => {
              const pos = projectToSamarindaMap(
                station.latitude!,
                station.longitude!,
              )
              const status = getStationPinStatus(station, fuelFilter)
              const isSelected = activeStation?.id === station.id
              const shortCode = station.code?.replace(/^(61|64)\./, '') ?? 'SPBU'

              return (
                <button
                  key={station.id}
                  type="button"
                  className={[
                    'map-pin',
                    `map-pin--${status}`,
                    isSelected ? 'map-pin--selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    left: `${(pos.x / 800) * 100}%`,
                    top: `${(pos.y / 520) * 100}%`,
                  }}
                  onClick={() => setSelectedId(station.id)}
                  aria-label={`${station.name}, status ${STATUS_LABELS[status]}`}
                  aria-pressed={isSelected}
                >
                  <span className="map-pin__dot" aria-hidden="true" />
                  <span className="map-pin__code">{shortCode}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Panel detail pin terpilih */}
      <aside className="samarinda-map__drawer" aria-live="polite">
        {activeStation ? (
          <>
            <div className="samarinda-map__drawer-head">
              <div>
                <p className="samarinda-map__drawer-eyebrow">
                  {activeStation.district ?? 'Samarinda'}
                  {activeStation.operational_hours
                    ? ` · ${activeStation.operational_hours}`
                    : ''}
                  {activeDistance ? ` · ~${activeDistance}` : ''}
                </p>
                <h2 className="samarinda-map__drawer-title">{activeStation.name}</h2>
                <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {activeStation.address}
                </p>
              </div>
              {activeStation.queue_level !== 'unknown' && (
                <QueueBadge level={activeStation.queue_level} />
              )}
            </div>

            <div className="samarinda-map__stocks">
              {FUEL_TYPES.map((fuel) => {
                const stock = activeStation.fuel_stocks.find(
                  (item) => item.fuel_type === fuel.key,
                )
                return (
                  <div className="samarinda-map__stock-item" key={fuel.key}>
                    <span className="samarinda-map__stock-label">{fuel.label}</span>
                    <StatusPill status={stock?.status ?? 'unknown'} />
                  </div>
                )
              })}
            </div>

            {activeStation.note_text && (
              <p className="station-card__note" style={{ marginTop: '0.5rem' }}>
                <span className="station-card__note-label">Catatan petugas</span>
                {activeStation.note_text}
              </p>
            )}

            <div className="samarinda-map__drawer-foot">
              <span className="station-card__age">
                {isStationStale(activeStation, now)
                  ? `Perlu verifikasi ulang (${oldestAgeLabel(activeStation, now)})`
                  : `Data tertua: ${oldestAgeLabel(activeStation, now)}`}
              </span>
              <div className="station-card__actions">
                <a
                  className="btn btn--ghost btn--sm"
                  href={googleMapsUrl(activeStation)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <NavigationIcon width={14} height={14} />
                  Rute Maps
                </a>
                <Link className="btn btn--primary btn--sm" to={`/spbu/${activeStation.id}`}>
                  Lihat Detail
                  <ChevronRightIcon width={14} height={14} />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <p className="text-muted">
            Tidak ada SPBU dengan koordinat pada filter saat ini.
          </p>
        )}
      </aside>
    </div>
  )
}
