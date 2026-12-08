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
