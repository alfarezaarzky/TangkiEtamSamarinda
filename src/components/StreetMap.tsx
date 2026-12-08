import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Station } from '../lib/backend/types'
import { fuelLabel, STATUS_LABELS, type FuelStatus, type FuelType } from '../lib/constants'
import { SAMARINDA_CENTER, type Coordinates } from '../lib/geo'
import { StatusPill } from './StatusPill'

const TILE = 256
const MIN_Z = 10
const MAX_Z = 17

function project(lat: number, lng: number, z: number) {
  const size = TILE * 2 ** z
  const sin = Math.sin((lat * Math.PI) / 180)
  return {
    x: ((lng + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  }
}

function unproject(x: number, y: number, z: number): Coordinates {
  const size = TILE * 2 ** z
  const n = Math.PI - (2 * Math.PI * y) / size
  return {
    latitude: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))),
    longitude: (x / size) * 360 - 180,
  }
}

function pinStatus(station: Station, filter: 'all' | FuelType): FuelStatus {
  const stocks =
    filter === 'all' ? station.fuel_stocks : station.fuel_stocks.filter((s) => s.fuel_type === filter)
  if (stocks.some((s) => s.status === 'tersedia')) return 'tersedia'
  if (stocks.some((s) => s.status === 'terbatas')) return 'terbatas'
  if (stocks.some((s) => s.status === 'kosong')) return 'kosong'
  return 'unknown'
}

interface StreetMapProps {
  stations: Station[]
  fuelFilter: 'all' | FuelType
  userCoords: Coordinates | null
}

export function StreetMap({ stations, fuelFilter, userCoords }: StreetMapProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState({ w: 0, h: 480 })
  const [zoom, setZoom] = useState(12)
  const [center, setCenter] = useState<Coordinates>(SAMARINDA_CENTER)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    const el = viewRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const c = project(center.latitude, center.longitude, zoom)
  const ox = c.x - size.w / 2
  const oy = c.y - size.h / 2
  const n = 2 ** zoom
  const tiles: { key: string; x: number; y: number; src: string }[] = []
  if (size.w > 0) {
    for (let ty = Math.floor(oy / TILE); ty <= Math.floor((oy + size.h) / TILE); ty++) {
      if (ty < 0 || ty >= n) continue
      for (let tx = Math.floor(ox / TILE); tx <= Math.floor((ox + size.w) / TILE); tx++) {
        const wrapped = ((tx % n) + n) % n
        tiles.push({
          key: `${zoom}/${tx}/${ty}`,
          x: tx * TILE - ox,
          y: ty * TILE - oy,
          src: `https://tile.openstreetmap.org/${zoom}/${wrapped}/${ty}.png`,
        })
      }
    }
  }

  const selected = stations.find((s) => s.id === selectedId) ?? null
  const me = userCoords ? project(userCoords.latitude, userCoords.longitude, zoom) : null

  function pan(dx: number, dy: number) {
    setCenter((prev) => {
      const p = project(prev.latitude, prev.longitude, zoom)
      return unproject(p.x - dx, p.y - dy, zoom)
    })
  }

  return (
    <section className="sm" aria-labelledby="sm-title">
      <div className="sm__head">
        <h2 id="sm-title">Peta Persebaran SPBU Kota Samarinda</h2>
        <p>
          {fuelFilter === 'all'
            ? 'Geser peta, perbesar, lalu ketuk pin untuk melihat status BBM.'
            : `Warna pin untuk status ${fuelLabel(fuelFilter)}. Ketuk pin untuk detail.`}
        </p>
      </div>
      <div
        ref={viewRef}
        className="sm__view"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const dx = e.clientX - drag.current.x
          const dy = e.clientY - drag.current.y
          drag.current = { x: e.clientX, y: e.clientY }
          pan(dx, dy)
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        {tiles.map((t) => (
          <img key={t.key} className="sm__tile" src={t.src} alt="" draggable={false} style={{ left: t.x, top: t.y }} />
        ))}
        {stations.map((s) => {
          if (s.latitude == null || s.longitude == null) return null
          const p = project(s.latitude, s.longitude, zoom)
          const left = p.x - ox
          const top = p.y - oy
          if (left < -20 || top < -40 || left > size.w + 20 || top > size.h + 20) return null
          const status = pinStatus(s, fuelFilter)
          return (
            <button
              key={s.id}
              type="button"
              className={`sm-pin sm-pin--${status}${s.id === selectedId ? ' sm-pin--active' : ''}`}
              style={{ left, top }}
              aria-label={`${s.name}, status ${STATUS_LABELS[status]}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setSelectedId(s.id)}
            >
              <span />
            </button>
          )
        })}
        {me && <div className="sm-me" style={{ left: me.x - ox, top: me.y - oy }} title="Lokasi Anda" />}

        <div className="sm__ctrl" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" aria-label="Perbesar peta" disabled={zoom >= MAX_Z} onClick={() => setZoom((z) => Math.min(MAX_Z, z + 1))}>+</button>
          <button type="button" aria-label="Perkecil peta" disabled={zoom <= MIN_Z} onClick={() => setZoom((z) => Math.max(MIN_Z, z - 1))}>&minus;</button>
          {userCoords && (
            <button
              type="button"
              aria-label="Pusatkan ke lokasi saya"
              onClick={() => {
                setCenter(userCoords)
                setZoom(14)
              }}
            >
              &#9678;
            </button>
          )}
        </div>

        {selected && (
          <div className="sm__popup" onPointerDown={(e) => e.stopPropagation()}>
            <button type="button" className="sm__popup-close" aria-label="Tutup" onClick={() => setSelectedId(null)}>&times;</button>
            <strong>{selected.name}</strong>
            <p>{selected.address}</p>
            <div className="sm__popup-fuels">
              {selected.fuel_stocks.map((f) => (
                <span key={f.fuel_type}>
                  {fuelLabel(f.fuel_type)} <StatusPill status={f.status} />
                </span>
              ))}
            </div>
            <Link className="btn btn--primary btn--sm" to={`/spbu/${selected.id}`}>Lihat detail &amp; peta</Link>
          </div>
        )}

        <a className="sm__attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          &copy; OpenStreetMap contributors
        </a>
      </div>
    </section>
  )
}
