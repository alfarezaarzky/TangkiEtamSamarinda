import { useRef, useState, type ChangeEvent } from 'react'
import { StationVisual } from '../../components/StationVisual'
import { StatusPill } from '../../components/StatusPill'
import { TrashIcon, UploadIcon } from '../../components/icons'
import type { Station } from '../../lib/backend/types'
import { fuelLabel } from '../../lib/constants'
import { removePhoto, savePhotoFile, useHasUploadedPhoto } from '../../lib/photos'

/** Ringkasan sesi: identitas SPBU, pratinjau publik, dan foto. */
export function StaffConsole({
  station,
  preview,
}: {
  station: Station
  preview: Station
}) {
  const uploaded = useHasUploadedPhoto(station.id)
  const fileRef = useRef<HTMLInputElement>(null)
  const [photoMsg, setPhotoMsg] = useState('')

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
          <span>
            {station.code
              ? `No. ${station.code} · akses petugas`
              : 'SPBU baru · akses petugas'}
          </span>
        </div>
      </div>

      <div className="scon__card">
        <h2>Pratinjau tampilan publik</h2>
        <ul className="scon__pills">
          {preview.fuel_stocks.map((fuel) => (
            <li key={fuel.fuel_type}>
              <span>{fuelLabel(fuel.fuel_type)}</span>
              <StatusPill status={fuel.status} />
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
    </section>
  )
}
