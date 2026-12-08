import type {
  FuelStatus,
  FuelType,
  QueueLevel,
  VerificationStatus,
} from '../constants'

export interface FuelStock {
  fuel_type: FuelType
  status: FuelStatus
  updated_at: string | null
}

export interface Station {
  id: string
  name: string
  code: string | null
  address: string
  district: string | null
  latitude: number | null
  longitude: number | null
  operational_hours: string | null
  queue_level: QueueLevel
  verification_status: VerificationStatus
  is_active: boolean
  note_text: string | null
  note_at: string | null
  created_at: string
  fuel_stocks: FuelStock[]
}

export interface AdminStation extends Station {
  failed_attempts: number
  locked_until: string | null
}

export type PinErrorCode =
  | 'PIN_INVALID'
  | 'PIN_LOCKED'
  | 'STATION_NOT_FOUND'
  | 'PIN_FORMAT'

export type PinResult =
  | { ok: true }
  | {
      ok: false
      error: PinErrorCode
      attempts_left?: number
      locked_until?: string | null
    }

export type VerifyResult = PinResult

export type UpdateResult =
  | { ok: true; updated: number }
  | {
      ok: false
      error: PinErrorCode
      attempts_left?: number
      locked_until?: string | null
    }

export interface RegisterStationInput {
  name: string
  address: string
  code?: string | null
  district?: string | null
  operationalHours?: string | null
  latitude?: number | null
  longitude?: number | null
  pin: string
}

/** Perubahan data SPBU oleh admin (hak akses penuh). Semua field opsional. */
export interface AdminUpdateStationInput {
  name?: string
  address?: string
  code?: string | null
  district?: string | null
  operationalHours?: string | null
  latitude?: number | null
  longitude?: number | null
}

export interface UpdateStockItem {
  fuel_type: FuelType
  status: FuelStatus
}

export interface UpdateStockInput {
  stationId: string
  pin: string
  staffName: string
  note?: string | null
  queueLevel?: QueueLevel
  items: UpdateStockItem[]
}

/** Pembaruan stok oleh admin: tanpa PIN SPBU, hak akses penuh. */
export interface AdminUpdateStockInput {
  stationId: string
  staffName: string
  note?: string | null
  queueLevel?: QueueLevel
  items: UpdateStockItem[]
}

export type UserRole = 'admin' | 'staff'

/**
 * Akun yang masuk lewat login. Petugas hanya boleh mengelola SPBU
 * pada stationIds; admin memiliki akses penuh (stationIds kosong =
 * semua SPBU).
 */
export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  stationIds: string[]
}

export interface LoginInput {
  email: string
  password: string
}

export interface PublicStockUpdate {
  id: string
  station_id: string
  note: string | null
  queue_level: QueueLevel
  changes: UpdateStockItem[]
  created_at: string
}

export type Unsubscribe = () => void

export interface Backend {
  /** true bila backend ini memakai data lokal (mode demo). */
  readonly isMock: boolean
  login(input: LoginInput): Promise<AuthUser | null>
  logout(): Promise<void>
  listStations(): Promise<Station[]>
  getStation(id: string): Promise<Station | null>
  getStationHistory(stationId: string, limit?: number): Promise<PublicStockUpdate[]>
  registerStation(input: RegisterStationInput): Promise<{ id: string }>
  adminUpdateStation(
    stationId: string,
    input: AdminUpdateStationInput,
  ): Promise<void>
  adminDeleteStation(stationId: string): Promise<void>
  verifyStationPin(stationId: string, pin: string): Promise<VerifyResult>
  changeStationPin(
    stationId: string,
    currentPin: string,
    newPin: string,
  ): Promise<PinResult>
  updateStock(input: UpdateStockInput): Promise<UpdateResult>
  adminUpdateStock(input: AdminUpdateStockInput): Promise<UpdateResult>
  listAdminStations(): Promise<AdminStation[]>
  adminSetVerification(
    stationId: string,
    status: VerificationStatus,
  ): Promise<void>
  adminSetActive(stationId: string, isActive: boolean): Promise<void>
  adminResetPin(stationId: string, newPin: string): Promise<void>
  adminUnlockPin(stationId: string): Promise<void>
  subscribe(onChange: () => void): Unsubscribe
}
