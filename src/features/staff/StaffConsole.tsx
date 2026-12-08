import { useRef, useState, type ChangeEvent } from 'react'
import { StationVisual } from '../../components/StationVisual'
import { StatusPill } from '../../components/StatusPill'
import { TrashIcon, UploadIcon } from '../../components/icons'
import { useNow } from '../../hooks/useNow'
import type { Station } from '../../lib/backend/types'
import { fuelLabel } from '../../lib/constants'
import { removePhoto, savePhotoFile, useHasUploadedPhoto } from '../../lib/photos'
import { ACCESS, STAFF_LIMITS, checkLimit, formatWait } from '../../lib/staff-limits'

/** Ringkasan sesi: identitas, kuota (petugas), foto, dan hak akses. */
export function StaffConsole({
  station,
  preview,
  mode = 'staff',
}: {
  station: Station
  preview: Station
  mode?: 'staff' | 'admin'
}) {
  const now = useNow(1000)
  const lim = checkLimit(station.id, now)
  const uploaded = useHasUploadedPhoto(station.id)
  const fileRef = useRef<HTMLInputElement>(null)
  const [photoMsg, setPhotoMsg] = useState('')
  const pct = Math.min(100, Math.round((lim.used / STAFF_LIMITS.perHour) * 100))

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      await savePhotoFile(station.id, file)
      setPhotoMsg('Foto tersimpan di perangkat ini.')
    } catch (err) {
      setPhotoMsg(err instanceof Error ? err.message : 'Gagal menyimpan foto.')
    }
  }

  return (
    <section className="scon" aria-label="Ringkasan petugas">
      <div className="scon__head">
        <span className="scon__thumb">
          <StationVisual station={station} />
        </span>
        <div className="scon__id">
          <strong>{station.name}</strong>
          <span>{station.code ? `No. ${station.code} · akses petugas` : 'SPBU baru · akses petugas'}</span>
        </div>
      </div>

      <div className="scon__card">
        <h2>Batas pembaruan</h2>
        {mode === 'admin' ? (
          <p className="scon__wait">
            Akses penuh admin: perbarui kapan pun, tanpa PIN dan tanpa kuota.
          </p>
        ) : (
          <>
            <div
              className="scon__quota-bar"
              role="progressbar"
              aria-label="Pembaruan jam ini"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ width: `${pct}%` }} />
              <span className="scon__quota-num">
                {lim.used} / {STAFF_LIMITS.perHour}
              </span>
            </div>
            <p className="scon__wait" role="status">
              {lim.ok
                ? 'Siap memperbarui sekarang.'
                : lim.reason === 'cooldown'
                  ? `Jeda ${formatWait(lim.waitMs)} sebelum pembaruan berikutnya.`
                  : `Batas per jam tercapai. Buka lagi dalam ${formatWait(lim.waitMs)}.`}
            </p>
          </>
        )}
      </div>

      <div className="scon__card">
        <h2>Pratinjau tampilan publik</h2>
        <ul className="scon__pills">
          {preview.fuel_stocks.map((f) => (
            <li key={f.fuel_type}>
              <span>{fuelLabel(f.fuel_type)}</span>
              <StatusPill status={f.status} />
            </li>
          ))}
        </ul>
      </div>

      <div className="scon__card">
        <h2>Foto SPBU</h2>
        <div className="scon__photo">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => fileRef.current?.click()}
          >
            <UploadIcon width={14} height={14} />
            Unggah foto
          </button>
          {uploaded && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                removePhoto(station.id)
                setPhotoMsg('Foto dihapus.')
              }}
            >
              <TrashIcon width={14} height={14} />
              Hapus
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={onFile}
          />
        </div>
        <p className="scon__note" role="status">
          {photoMsg || 'Foto tampil di kartu dan detail SPBU.'}
        </p>
      </div>

      <div className="scon__card scon__access">
        <div>
          <h2>Bisa dilakukan {mode === 'admin' ? 'di sini' : 'petugas'}</h2>
          <ul className="yes">
            {ACCESS.staff.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{mode === 'admin' ? 'Akses penuh admin' : 'Khusus admin'}</h2>
          <ul className={mode === 'admin' ? 'yes' : 'no'}>
            {ACCESS.adminOnly.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
