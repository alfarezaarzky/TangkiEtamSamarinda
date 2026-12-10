import {
  PIN_PATTERN,
  STATION_ADDRESS_MAX_LENGTH,
  STATION_ADDRESS_MIN_LENGTH,
  STATION_CODE_MAX_LENGTH,
  STATION_NAME_MAX_LENGTH,
  STATION_NAME_MIN_LENGTH,
  NOTE_MAX_LENGTH,
} from './constants'

export function isValidPin(pin: string): boolean {
  return PIN_PATTERN.test(pin)
}

export function onlyDigits(value: string, maxLength = 4): string {
  return value.replace(/\D/g, '').slice(0, maxLength)
}

export type StationFieldErrors = Partial<
  Record<
    | 'name'
    | 'address'
    | 'code'
    | 'pin'
    | 'district'
    | 'operationalHours'
    | 'latitude'
    | 'longitude',
    string
  >
>

export interface StationFormValues {
  name: string
  address: string
  code: string
  pin: string
}

export function validateStationForm(values: StationFormValues): StationFieldErrors {
  const errors: StationFieldErrors = {}
  const name = values.name.trim()
  const address = values.address.trim()
  const code = values.code.trim()

  if (name.length < STATION_NAME_MIN_LENGTH) {
    errors.name = `Nama SPBU minimal ${STATION_NAME_MIN_LENGTH} karakter.`
  } else if (name.length > STATION_NAME_MAX_LENGTH) {
    errors.name = `Nama SPBU maksimal ${STATION_NAME_MAX_LENGTH} karakter.`
  }

  if (address.length < STATION_ADDRESS_MIN_LENGTH) {
    errors.address = `Alamat minimal ${STATION_ADDRESS_MIN_LENGTH} karakter.`
  } else if (address.length > STATION_ADDRESS_MAX_LENGTH) {
    errors.address = `Alamat maksimal ${STATION_ADDRESS_MAX_LENGTH} karakter.`
  }

  if (code.length > STATION_CODE_MAX_LENGTH) {
    errors.code = `Nomor SPBU maksimal ${STATION_CODE_MAX_LENGTH} karakter.`
  }

  if (!isValidPin(values.pin)) {
    errors.pin = 'PIN harus 4 digit angka.'
  }

  return errors
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.keys(errors).length > 0
}

export function validateStaffName(value: string): string | null {
  if (value.trim().length === 0) return 'Nama petugas wajib diisi.'
  if (value.trim().length > 80) return 'Nama petugas maksimal 80 karakter.'
  return null
}

export function validateNote(value: string): string | null {
  if (value.length > NOTE_MAX_LENGTH) {
    return `Catatan maksimal ${NOTE_MAX_LENGTH} karakter.`
  }
  return null
}

export interface LoginFieldErrors {
  email?: string
  password?: string
}

/** Validasi ringan sebelum memanggil backend: wajib isi dan format email. */
export function validateLogin(values: {
  email: string
  password: string
}): LoginFieldErrors {
  const errors: LoginFieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = 'Email wajib diisi.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Format email belum benar, contoh: nama@domain.id.'
  }

  if (!values.password) {
    errors.password = 'Kata sandi wajib diisi.'
  }

  return errors
}

export interface CoordinateFieldErrors {
  latitude?: string
  longitude?: string
}

/** Koordinat opsional, tetapi bila diisi harus angka pada rentang peta. */
export function validateCoordinates(values: {
  latitude: string
  longitude: string
}): CoordinateFieldErrors {
  const errors: CoordinateFieldErrors = {}
  const latText = values.latitude.trim()
  const lngText = values.longitude.trim()

  if (latText) {
    const lat = Number(latText)
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.latitude = 'Latitude harus angka antara -90 dan 90.'
    }
  }

  if (lngText) {
    const lng = Number(lngText)
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      errors.longitude = 'Longitude harus angka antara -180 dan 180.'
    }
  }

  if ((latText && !lngText) || (!latText && lngText)) {
    errors.latitude = errors.latitude ?? 'Isi latitude dan longitude berpasangan.'
    errors.longitude = errors.longitude ?? 'Isi latitude dan longitude berpasangan.'
  }

  return errors
}
