import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Banner } from '../../components/Banner'
import { ArrowLeftIcon, NavigationIcon } from '../../components/icons'
import { getBackend } from '../../lib/backend'
import type { Station } from '../../lib/backend/types'
import {
  OPERATIONAL_HOURS_OPTIONS,
  SAMARINDA_DISTRICTS,
} from '../../lib/constants'
import { stationKeys } from '../../lib/queryKeys'
import {
  hasErrors,
  validateCoordinates,
  validateStationForm,
  type StationFieldErrors,
} from '../../lib/validation'

interface EditStationFormProps {
  station: Station
  onDone: (message: string) => void
  onBack: () => void
}

function toFormValues(station: Station) {
  return {
    name: station.name,
    address: station.address,
    code: station.code ?? '',
    district: station.district ?? '',
    operationalHours: station.operational_hours ?? '',
    latitude: station.latitude != null ? String(station.latitude) : '',
    longitude: station.longitude != null ? String(station.longitude) : '',
    pin: '0000', // tak dipakai; validasi ulang pakai bentuk yang sama
  }
}

/**
 * Formulir hak akses penuh admin: ubah data SPBU (nama, alamat, nomor,
 * kecamatan, jam operasional, koordinat). Khusus admin — petugas hanya
 * bisa memperbarui stok.
 */
export function EditStationForm({ station, onDone, onBack }: EditStationFormProps) {
  const queryClient = useQueryClient()
  const [values, setValues] = useState(() => toFormValues(station))
  const [errors, setErrors] = useState<StationFieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)

  function update<K extends keyof typeof values>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function useMyLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('latitude', pos.coords.latitude.toFixed(6))
        update('longitude', pos.coords.longitude.toFixed(6))
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  function parseCoordinate(raw: string): number | null {
    const trimmed = raw.trim()
    if (trimmed.length === 0) return null
    const n = Number(trimmed)
    return Number.isFinite(n) ? n : null
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = {
      ...validateStationForm(values),
      ...validateCoordinates(values),
    }
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors)
      return
    }

    // Koordinat: validasi tambahan rentang Samarinda & sekitarnya.
    const lat = parseCoordinate(values.latitude)
    const lon = parseCoordinate(values.longitude)
    const rangeErrors: StationFieldErrors = {}
    if (lat != null && (lat < -5.5 || lat > 0.5)) {
      rangeErrors.latitude = 'Lintang di luar rentang Kalimantan Timur (0 sampai -5.5).'
    }
    if (lon != null && (lon < 115.5 || lon > 119.5)) {
      rangeErrors.longitude = 'Bujur di luar rentang Kalimantan Timur (115.5 sampai 119.5).'
    }
    if (hasErrors(rangeErrors)) {
      setErrors(rangeErrors)
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      await getBackend().adminUpdateStation(station.id, {
        name: values.name,
        address: values.address,
        code: values.code,
        district: values.district,
        operationalHours: values.operationalHours,
        latitude: lat,
        longitude: lon,
      })
      await queryClient.invalidateQueries({ queryKey: stationKeys.all })
      onDone(`Data ${values.name.trim()} berhasil diperbarui.`)
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan.'
      setSubmitError(
        msg === 'FORBIDDEN'
          ? 'Akun ini tidak memiliki peran admin.'
          : msg === 'NAME_INVALID'
            ? 'Nama SPBU tidak valid.'
            : msg === 'ADDRESS_INVALID'
              ? 'Alamat SPBU tidak valid.'
              : `Gagal menyimpan: ${msg}`,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="staff-panel" style={{ maxWidth: 560 }}>
      <button type="button" className="detail__back" onClick={onBack}>
        <ArrowLeftIcon width={18} height={18} />
        Kembali ke daftar admin
      </button>
      <h1 className="staff-panel__title mt-4">Ubah Data SPBU</h1>
      <p className="staff-panel__desc">
        Hak akses penuh admin: ubah nama, alamat, dan koordinat. Perubahan
        langsung tampil di papan publik.
      </p>

      {submitError && (
        <Banner tone="error" title="Gagal menyimpan" live={false}>
          {submitError}
        </Banner>
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="edit-name">
            Nama SPBU
          </label>
          <input
            id="edit-name"
            className={errors.name ? 'input input--error' : 'input'}
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'edit-name-error' : undefined}
          />
          {errors.name && (
            <p className="field__error" id="edit-name-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="edit-address">
            Alamat
          </label>
          <input
            id="edit-address"
            className={errors.address ? 'input input--error' : 'input'}
            value={values.address}
            onChange={(e) => update('address', e.target.value)}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'edit-address-error' : undefined}
          />
          {errors.address && (
            <p className="field__error" id="edit-address-error">
              {errors.address}
            </p>
          )}
        </div>

        <div className="form-row form-row--two">
          <div className="field">
            <label className="field__label" htmlFor="edit-code">
              Nomor SPBU
            </label>
            <input
              id="edit-code"
              className={errors.code ? 'input input--error' : 'input'}
              placeholder="64.751.xx"
              value={values.code}
              onChange={(e) => update('code', e.target.value)}
              aria-invalid={Boolean(errors.code)}
              aria-describedby={errors.code ? 'edit-code-error' : undefined}
            />
            {errors.code && (
              <p className="field__error" id="edit-code-error">
                {errors.code}
              </p>
            )}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="edit-district">
              Kecamatan
            </label>
            <select
              id="edit-district"
              className="input"
              value={values.district}
              onChange={(e) => update('district', e.target.value)}
            >
              <option value="">Tidak dicantumkan</option>
              {SAMARINDA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="edit-hours">
            Jam operasional
          </label>
          <select
            id="edit-hours"
            className="input"
            value={values.operationalHours}
            onChange={(e) => update('operationalHours', e.target.value)}
          >
            <option value="">Tidak dicantumkan</option>
            {OPERATIONAL_HOURS_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row form-row--two">
          <div className="field">
            <label className="field__label" htmlFor="edit-lat">
              Lintang (latitude)
            </label>
            <input
              id="edit-lat"
              className={errors.latitude ? 'input input--error' : 'input'}
              inputMode="decimal"
              placeholder="-0.5"
              value={values.latitude}
              onChange={(e) => update('latitude', e.target.value)}
              aria-invalid={Boolean(errors.latitude)}
              aria-describedby={errors.latitude ? 'edit-lat-error' : undefined}
            />
            {errors.latitude && (
              <p className="field__error" id="edit-lat-error">
                {errors.latitude}
              </p>
            )}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="edit-lon">
              Bujur (longitude)
            </label>
            <input
              id="edit-lon"
              className={errors.longitude ? 'input input--error' : 'input'}
              inputMode="decimal"
              placeholder="117.15"
              value={values.longitude}
              onChange={(e) => update('longitude', e.target.value)}
              aria-invalid={Boolean(errors.longitude)}
              aria-describedby={errors.longitude ? 'edit-lon-error' : undefined}
            />
            {errors.longitude && (
              <p className="field__error" id="edit-lon-error">
                {errors.longitude}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={useMyLocation}
          disabled={locating}
        >
          <NavigationIcon width={14} height={14} />
          {locating ? 'Mencari lokasi…' : 'Pakai lokasi saya'}
        </button>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
          >
            {submitting ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            Batal
          </button>
        </div>
      </form>
    </div>
  )
}
