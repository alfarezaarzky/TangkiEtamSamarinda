import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Banner } from '../../components/Banner'
import { PinInput } from '../../components/PinInput'
import { NavigationIcon } from '../../components/icons'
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

interface RegisterStationProps {
  onRegistered: (station: Station) => void
  onBack: () => void
}

const EMPTY_VALUES = {
  name: '',
  address: '',
  code: '',
  district: 'Samarinda Kota',
  operationalHours: '06.00 – 22.00 WITA',
  latitude: '',
  longitude: '',
  pin: '',
}

function mapError(message: string): string {
  switch (message) {
    case 'PIN_FORMAT':
      return 'PIN harus 4 digit angka.'
    case 'NAME_INVALID':
      return 'Nama SPBU tidak valid.'
    case 'ADDRESS_INVALID':
      return 'Alamat SPBU tidak valid.'
    case 'CODE_INVALID':
      return 'Nomor SPBU terlalu panjang.'
    default:
      return 'Gagal mendaftarkan SPBU. Coba lagi.'
  }
}

export function RegisterStation({ onRegistered, onBack }: RegisterStationProps) {
  const queryClient = useQueryClient()
  const [values, setValues] = useState(EMPTY_VALUES)
  const [errors, setErrors] = useState<StationFieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)

  function update<K extends keyof typeof EMPTY_VALUES>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function fillGpsCoordinates() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSubmitError('Browser ini tidak mendukung pengambilan koordinat GPS.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValues((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }))
        setLocating(false)
      },
      () => {
        setSubmitError('Gagal mengambil koordinat GPS. Anda tetap bisa mengisi manual atau mengosongkannya.')
        setLocating(false)
      },
      { timeout: 8000 },
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitError(null)
    const fieldErrors = {
      ...validateStationForm(values),
      ...validateCoordinates(values),
    }
    setErrors(fieldErrors)
    if (hasErrors(fieldErrors)) return

    const lat = values.latitude.trim() ? Number(values.latitude) : null
    const lng = values.longitude.trim() ? Number(values.longitude) : null

    setSubmitting(true)
    try {
      const { id } = await getBackend().registerStation({
        name: values.name,
        address: values.address,
        code: values.code,
        district: values.district,
        operationalHours: values.operationalHours,
        latitude: lat !== null && Number.isFinite(lat) ? lat : null,
        longitude: lng !== null && Number.isFinite(lng) ? lng : null,
        pin: values.pin,
      })
      const station = await getBackend().getStation(id)
      if (!station) throw new Error('NOT_FOUND')
      await queryClient.invalidateQueries({ queryKey: stationKeys.all })
      onRegistered(station)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setSubmitError(mapError(message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="staff-panel">
      <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
        ← Kembali
      </button>
      <h1 className="staff-panel__title mt-4">Tambah SPBU Baru</h1>
      <p className="staff-panel__desc">
        SPBU baru langsung terverifikasi. PIN yang dibuat dipakai petugas shift
        untuk memperbarui stok SPBU ini.
      </p>

      {submitError && (
        <div className="stack-3" style={{ marginBottom: '1rem' }}>
          <Banner tone="error" title="Pendaftaran gagal">
            {submitError}
          </Banner>
        </div>
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="register-name">
            Nama SPBU <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="register-name"
            className={errors.name ? 'input input--error' : 'input'}
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="Contoh: SPBU Pertamina 64.751.28"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            autoComplete="organization"
          />
          {errors.name && (
            <p className="field__error" id="register-name-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="register-address">
            Alamat <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="register-address"
            className={errors.address ? 'input input--error' : 'input'}
            value={values.address}
            onChange={(event) => update('address', event.target.value)}
            placeholder="Jalan, kelurahan, Samarinda"
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'register-address-error' : undefined}
            autoComplete="street-address"
          />
          {errors.address && (
            <p className="field__error" id="register-address-error">
              {errors.address}
            </p>
          )}
        </div>

        <div className="form-row form-row--two">
          <div className="field">
            <label className="field__label" htmlFor="register-district">
              Kecamatan (Samarinda)
            </label>
            <select
              id="register-district"
              className="select-compact"
              value={values.district}
              onChange={(event) => update('district', event.target.value)}
            >
              {SAMARINDA_DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="register-hours">
              Jam Operasional
            </label>
            <select
              id="register-hours"
              className="select-compact"
              value={values.operationalHours}
              onChange={(event) => update('operationalHours', event.target.value)}
            >
              {OPERATIONAL_HOURS_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="register-code">
            Nomor SPBU (opsional)
          </label>
          <input
            id="register-code"
            className={errors.code ? 'input input--error' : 'input'}
            value={values.code}
            onChange={(event) => update('code', event.target.value)}
            placeholder="Contoh: 64.751.28"
            aria-invalid={Boolean(errors.code)}
          />
          {errors.code && <p className="field__error">{errors.code}</p>}
        </div>

        <div className="field">
          <div className="flex-between">
            <span className="field__label">Koordinat Peta (opsional)</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={fillGpsCoordinates}
              disabled={locating}
            >
              <NavigationIcon width={14} height={14} />
              {locating ? 'Mengambil GPS…' : 'Ambil lokasi saat ini'}
            </button>
          </div>
          <div className="form-row form-row--two">
            <input
              aria-label="Latitude"
              className={errors.latitude ? 'input input--error' : 'input'}
              value={values.latitude}
              onChange={(event) => update('latitude', event.target.value)}
              placeholder="Latitude (mis. -0.5021)"
              inputMode="decimal"
              aria-invalid={Boolean(errors.latitude)}
              aria-describedby={errors.latitude ? 'register-latitude-error' : undefined}
            />
            <input
              aria-label="Longitude"
              className={errors.longitude ? 'input input--error' : 'input'}
              value={values.longitude}
              onChange={(event) => update('longitude', event.target.value)}
              placeholder="Longitude (mis. 117.1536)"
              inputMode="decimal"
              aria-invalid={Boolean(errors.longitude)}
              aria-describedby={errors.longitude ? 'register-longitude-error' : undefined}
            />
          </div>
          {(errors.latitude || errors.longitude) && (
            <p className="field__error" id={errors.latitude ? 'register-latitude-error' : 'register-longitude-error'}>
              {errors.latitude ?? errors.longitude}
            </p>
          )}
          <p className="field__hint">
            Digunakan untuk menampilkan SPBU di peta Samarinda dan perhitungan jarak terdekat.
          </p>
        </div>

        <PinInput
          value={values.pin}
          onChange={(pin) => update('pin', pin)}
          label="Buat PIN 4 digit"
          hint="PIN dipakai petugas shift untuk memperbarui stok. Simpan baik-baik."
          error={errors.pin}
        />

        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Mendaftarkan…' : 'Daftarkan SPBU'}
        </button>
      </form>
    </div>
  )
}
