import { useRef, useState, type ChangeEvent } from 'react'
import { StationVisual } from '../../components/StationVisual'
import { StatusPill } from '../../components/StatusPill'
import { TrashIcon, UploadIcon } from '../../components/icons'
import type { Station } from '../../lib/backend/types'
import { fuelLabel } from '../../lib/constants'
import { isSupabaseConfigured } from '../../lib/supabase'
import { removePhoto, savePhotoFile, useStationPhotoStatus } from '../../lib/photos'

/** Ringkasan sesi: identitas SPBU, pratinjau publik, dan foto. */
export function StaffConsole({
  station,
  preview,
  canManagePhoto,
}: {
  station: Station
  preview: Station
  canManagePhoto: boolean
}) {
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

      {canManagePhoto && <StationPhotoManager stationId={station.id} />}
    </section>
  )
}

function StationPhotoManager({ stationId }: { stationId: string }) {
  const uploadedPhoto = useStationPhotoStatus(stationId)
  const [photoOverride, setPhotoOverride] = useState<boolean | null>(null)
  const [photoMsg, setPhotoMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const uploaded = photoOverride ?? uploadedPhoto.uploaded

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setSaving(true)
    setPhotoMsg('')
    try {
      await savePhotoFile(stationId, file)
      setPhotoOverride(true)
      setPhotoMsg(
        isSupabaseConfigured
          ? 'Foto tersimpan dan dapat dilihat publik di perangkat lain.'
          : 'Mode demo: foto hanya tersimpan di perangkat ini.',
      )
    } catch (err) {
      setPhotoMsg(err instanceof Error ? err.message : 'Gagal menyimpan foto.')
    } finally {
      setSaving(false)
    }
  }

  async function onRemovePhoto() {
    setPhotoMsg('')
    try {
      await removePhoto(stationId)
      setPhotoOverride(false)
      setPhotoMsg('Foto dihapus.')
    } catch (err) {
      setPhotoMsg(err instanceof Error ? err.message : 'Gagal menghapus foto.')
    }
  }

  return (
    <div className="scon__card">
      <h2>Foto SPBU</h2>
      <div className="scon__photo">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => fileRef.current?.click()}
          disabled={saving}
        >
          <UploadIcon width={14} height={14} />
          {saving ? 'Mengunggah…' : 'Unggah foto'}
        </button>
        {uploaded && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => void onRemovePhoto()}
            disabled={saving}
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
        {photoMsg ||
          uploadedPhoto.error ||
          'Foto publik tampil di detail SPBU dan swiper kartu SPBU.'}
      </p>
    </div>
  )
}
