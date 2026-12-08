import {
  FUEL_TYPES,
  MAX_PIN_ATTEMPTS,
  MOCK_CHANNEL_NAME,
  MOCK_DEMO_PIN,
  MOCK_STORAGE_KEY,
  NOTE_MAX_LENGTH,
  PIN_LOCK_MS,
  PIN_PATTERN,
  SELECTABLE_QUEUE_LEVELS,
  SELECTABLE_STATUSES,
  STATION_ADDRESS_MAX_LENGTH,
  STATION_ADDRESS_MIN_LENGTH,
  STATION_CODE_MAX_LENGTH,
  STATION_NAME_MAX_LENGTH,
  STATION_NAME_MIN_LENGTH,
} from '../constants'
import type {
  FuelStatus,
  FuelType,
  QueueLevel,
  VerificationStatus,
} from '../constants'
import type {
  AdminStation,
  AdminUpdateStockInput,
  AdminUpdateStationInput,
  AuthUser,
  Backend,
  FuelStock,
  LoginInput,
  PinResult,
  PublicStockUpdate,
  RegisterStationInput,
  Station,
  Unsubscribe,
  UpdateResult,
  UpdateStockInput,
  UpdateStockItem,
  VerifyResult,
} from './types'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

interface MockPin {
  pin: string
  failed_attempts: number
  locked_until: string | null
}

interface MockUser {
  id: string
  name: string
  email: string
  password: string
  role: AuthUser['role']
  /** SPBU yang dikelola petugas; admin mengosongkannya (akses penuh). */
  stationIds: string[]
}

/**
 * Akun demo mode lokal. Admin memiliki akses penuh; petugas hanya
 * mengelola SPBU yang ditugaskan padanya.
 */
const DEMO_USERS: MockUser[] = [
  {
    id: 'u-admin-demo',
    name: 'Admin Tangki Etam',
    email: 'admin@tangkietam.id',
    password: 'admin123',
    role: 'admin',
    stationIds: [],
  },
  {
    id: 'u-staff-demo',
    name: 'Petugas COCO',
    email: 'petugas@tangkietam.id',
    password: 'petugas123',
    role: 'staff',
    stationIds: [
      '11111111-1111-4111-8111-111111111111',
      '88888888-8888-4888-8888-888888888888',
    ],
  },
]

interface AuditEntry {
  id: string
  station_id: string
  staff_name: string
  note: string | null
  queue_level: QueueLevel
  changes: UpdateStockItem[]
  created_at: string
}

interface MockState {
  version: 2
  stations: Station[]
  pins: Record<string, MockPin>
  audit: AuditEntry[]
}

export interface MockBackendOptions {
  storage?: StorageLike
  latencyMs?: number
  broadcast?: boolean
  seed?: MockState
}

function createId(): string {
  const cryptoObj = globalThis.crypto as Crypto | undefined
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8
    return value.toString(16)
  })
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

function stock(
  fuelType: FuelType,
  status: FuelStatus,
  updatedAt: string | null,
): FuelStock {
  return { fuel_type: fuelType, status, updated_at: updatedAt }
}

function allStocks(status: FuelStatus, updatedAt: string | null): FuelStock[] {
  return FUEL_TYPES.map((fuel) => stock(fuel.key, status, updatedAt))
}

/**
 * Data SPBU Pertamina wilayah Kota Samarinda, Kalimantan Timur.
 * PIN demo untuk semua SPBU contoh: 1111.
 * Satu SPBU (64.751.23) sengaja berstatus pending untuk pengujian verifikasi admin.
 */
export function buildSeedState(now: number = Date.now()): MockState {
  const iso = (offsetMs: number) => new Date(now - offsetMs).toISOString()

  const stations: Station[] = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'SPBU COCO Pertamina 61.751.01',
      code: '61.751.01',
      address: 'Jl. Kesuma Bangsa, Kel. Bugis, Kec. Samarinda Kota',
      district: 'Samarinda Kota',
      latitude: -0.502,
      longitude: 117.151,
      operational_hours: '24 Jam',
      queue_level: 'lancar',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Stok lengkap 24 jam, antrean roda 2 & 4 lancar.',
      note_at: iso(15 * MINUTE),
      created_at: iso(240 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(15 * MINUTE)),
        stock('pertamax', 'tersedia', iso(15 * MINUTE)),
        stock('pertamax_turbo', 'tersedia', iso(15 * MINUTE)),
        stock('solar', 'terbatas', iso(15 * MINUTE)),
        stock('dexlite', 'tersedia', iso(15 * MINUTE)),
      ],
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'SPBU COCO Pertamina 61.751.02',
      code: '61.751.02',
      address: 'Jl. Slamet Riyadi, Kel. Karang Asam Ulu, Kec. Sungai Kunjang',
      district: 'Sungai Kunjang',
      latitude: -0.528,
      longitude: 117.135,
      operational_hours: '24 Jam',
      queue_level: 'sedang',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Jalur Pertalite agak ramai arah Jembatan Mahakam.',
      note_at: iso(12 * MINUTE),
      created_at: iso(220 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(12 * MINUTE)),
        stock('pertamax', 'tersedia', iso(12 * MINUTE)),
        stock('pertamax_turbo', 'tersedia', iso(12 * MINUTE)),
        stock('solar', 'tersedia', iso(12 * MINUTE)),
        stock('dexlite', 'tersedia', iso(12 * MINUTE)),
      ],
    },
    {
      id: '44444444-4444-4444-8444-444444444444',
      name: 'SPBU Pertamina 64.751.03',
      code: '64.751.03',
      address: 'Jl. Ir. H. Juanda, Kel. Air Putih, Kec. Samarinda Ulu',
      district: 'Samarinda Ulu',
      latitude: -0.4875,
      longitude: 117.129,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'padat',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Antrean padat ±15 menit, jalur roda 4 diatur petugas.',
      note_at: iso(25 * MINUTE),
      created_at: iso(190 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(25 * MINUTE)),
        stock('pertamax', 'tersedia', iso(25 * MINUTE)),
        stock('pertamax_turbo', 'terbatas', iso(25 * MINUTE)),
        stock('solar', 'kosong', iso(25 * MINUTE)),
        stock('dexlite', 'terbatas', iso(25 * MINUTE)),
      ],
    },
    {
      id: '55555555-5555-4555-8555-555555555555',
      name: 'SPBU Pertamina 64.751.09',
      code: '64.751.09',
      address: 'Jl. Panglima M. Noor No. 50, Kel. Sempaja Selatan, Kec. Samarinda Utara',
      district: 'Samarinda Utara',
      latitude: -0.453,
      longitude: 117.161,
      operational_hours: '24 Jam',
      queue_level: 'sedang',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Solar & Dexlite tersedia untuk kendaraan niaga.',
      note_at: iso(50 * MINUTE),
      created_at: iso(180 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(50 * MINUTE)),
        stock('pertamax', 'tersedia', iso(50 * MINUTE)),
        stock('pertamax_turbo', 'kosong', iso(50 * MINUTE)),
        stock('solar', 'tersedia', iso(50 * MINUTE)),
        stock('dexlite', 'tersedia', iso(50 * MINUTE)),
      ],
    },
    {
      id: '66666666-6666-4666-8666-666666666666',
      name: 'SPBU Pertamina 64.751.11',
      code: '64.751.11',
      address: 'Jl. Sultan Sulaiman No. 8, Kel. Sambutan, Kec. Sambutan',
      district: 'Sambutan',
      latitude: -0.5175,
      longitude: 117.177,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'lancar',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Pengisian pagi lancar, mohon konfirmasi kondisi siang.',
      note_at: iso(4 * HOUR + 20 * MINUTE),
      created_at: iso(160 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'terbatas', iso(4 * HOUR + 20 * MINUTE)),
        stock('pertamax', 'tersedia', iso(4 * HOUR + 10 * MINUTE)),
        stock('pertamax_turbo', 'kosong', iso(4 * HOUR + 10 * MINUTE)),
        stock('solar', 'tersedia', iso(4 * HOUR)),
        stock('dexlite', 'terbatas', iso(4 * HOUR)),
      ],
    },
    {
      id: '77777777-7777-4777-8777-777777777777',
      name: 'SPBU Pertamina 64.751.14',
      code: '64.751.14',
      address: 'Jl. Urip Sumoharjo No. 111, Kel. Sidomulyo, Kec. Samarinda Ilir',
      district: 'Samarinda Ilir',
      latitude: -0.4955,
      longitude: 117.1635,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'lancar',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Pertalite baru isi tangki, langsung merapat.',
      note_at: iso(70 * MINUTE),
      created_at: iso(150 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(70 * MINUTE)),
        stock('pertamax', 'tersedia', iso(70 * MINUTE)),
        stock('pertamax_turbo', 'terbatas', iso(70 * MINUTE)),
        stock('solar', 'kosong', iso(70 * MINUTE)),
        stock('dexlite', 'tersedia', iso(70 * MINUTE)),
      ],
    },
    {
      id: '88888888-8888-4888-8888-888888888888',
      name: 'SPBU Pertamina 64.751.16',
      code: '64.751.16',
      address: 'Jl. Teuku Umar No. 43, Kel. Karang Asam Ilir, Kec. Sungai Kunjang',
      district: 'Sungai Kunjang',
      latitude: -0.5125,
      longitude: 117.1165,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'sedang',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Pertalite habis sementara, Pertamax masih tersedia.',
      note_at: iso(3 * HOUR + 40 * MINUTE),
      created_at: iso(140 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'kosong', iso(3 * HOUR + 40 * MINUTE)),
        stock('pertamax', 'tersedia', iso(3 * HOUR + 40 * MINUTE)),
        stock('pertamax_turbo', 'tersedia', iso(3 * HOUR + 40 * MINUTE)),
        stock('solar', 'terbatas', iso(3 * HOUR + 40 * MINUTE)),
        stock('dexlite', 'tersedia', iso(3 * HOUR + 40 * MINUTE)),
      ],
    },
    {
      id: '99999999-9999-4999-8999-999999999999',
      name: 'SPBU Pertamina 64.751.18',
      code: '64.751.18',
      address: 'Jl. H.M. Rifaddin, Kel. Tani Aman, Kec. Loa Janan Ilir',
      district: 'Loa Janan Ilir',
      latitude: -0.5565,
      longitude: 117.116,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'lancar',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Jalur lintas Balikpapan–Samarinda ramai lancar.',
      note_at: iso(45 * MINUTE),
      created_at: iso(130 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(45 * MINUTE)),
        stock('pertamax', 'tersedia', iso(45 * MINUTE)),
        stock('pertamax_turbo', 'unknown', null),
        stock('solar', 'tersedia', iso(45 * MINUTE)),
        stock('dexlite', 'tersedia', iso(45 * MINUTE)),
      ],
    },
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'SPBU Pertamina 64.751.19',
      code: '64.751.19',
      address: 'Jl. KH. Mas Mansyur No. 50, Kel. Loa Bakung, Kec. Sungai Kunjang',
      district: 'Sungai Kunjang',
      latitude: -0.5315,
      longitude: 117.1085,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'lancar',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Semua nozzle aktif, pembayaran QRIS lancar.',
      note_at: iso(115 * MINUTE),
      created_at: iso(110 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'tersedia', iso(115 * MINUTE)),
        stock('pertamax', 'tersedia', iso(115 * MINUTE)),
        stock('pertamax_turbo', 'terbatas', iso(115 * MINUTE)),
        stock('solar', 'terbatas', iso(115 * MINUTE)),
        stock('dexlite', 'tersedia', iso(115 * MINUTE)),
      ],
    },
    {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'SPBU Pertamina 64.751.22',
      code: '64.751.22',
      address: 'Jl. A. Wahab Syahranie No. 199, Kel. Sempaja Selatan, Kec. Samarinda Utara',
      district: 'Samarinda Utara',
      latitude: -0.4585,
      longitude: 117.145,
      operational_hours: '24 Jam',
      queue_level: 'padat',
      verification_status: 'verified',
      is_active: true,
      note_text: 'Pertalite menipis, antrean roda 2 hingga pintu masuk.',
      note_at: iso(18 * MINUTE),
      created_at: iso(100 * HOUR),
      fuel_stocks: [
        stock('pertalite', 'terbatas', iso(18 * MINUTE)),
        stock('pertamax', 'tersedia', iso(18 * MINUTE)),
        stock('pertamax_turbo', 'tersedia', iso(18 * MINUTE)),
        stock('solar', 'kosong', iso(18 * MINUTE)),
        stock('dexlite', 'tersedia', iso(18 * MINUTE)),
      ],
    },
    {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      name: 'SPBU Pertamina 64.751.23',
      code: '64.751.23',
      address: 'Jl. APT Pranoto, Kel. Sungai Keledang, Kec. Samarinda Seberang',
      district: 'Samarinda Seberang',
      latitude: -0.5165,
      longitude: 117.1365,
      operational_hours: '06.00 – 22.00 WITA',
      queue_level: 'unknown',
      verification_status: 'pending',
      is_active: true,
      note_text: null,
      note_at: null,
      created_at: iso(2 * HOUR),
      fuel_stocks: allStocks('unknown', null),
    },
  ]

  const pins: Record<string, MockPin> = {}
  for (const station of stations) {
    pins[station.id] = {
      pin: MOCK_DEMO_PIN,
      failed_attempts: 0,
      locked_until: null,
    }
  }

  const audit: AuditEntry[] = [
    {
      id: 'audit-1',
      station_id: stations[0].id,
      staff_name: 'Rizky',
      note: stations[0].note_text,
      queue_level: 'lancar',
      changes: [
        { fuel_type: 'pertalite', status: 'tersedia' },
        { fuel_type: 'pertamax', status: 'tersedia' },
        { fuel_type: 'pertamax_turbo', status: 'tersedia' },
        { fuel_type: 'solar', status: 'terbatas' },
        { fuel_type: 'dexlite', status: 'tersedia' },
      ],
      created_at: iso(15 * MINUTE),
    },
    {
      id: 'audit-2',
      station_id: stations[0].id,
      staff_name: 'Hendra',
      note: 'Pengiriman mobil tangki Pertalite selesai bongkar.',
      queue_level: 'sedang',
      changes: [
        { fuel_type: 'pertalite', status: 'tersedia' },
        { fuel_type: 'solar', status: 'kosong' },
      ],
      created_at: iso(3 * HOUR + 10 * MINUTE),
    },
    {
      id: 'audit-3',
      station_id: stations[3].id,
      staff_name: 'Sari',
      note: stations[3].note_text,
      queue_level: 'padat',
      changes: [
        { fuel_type: 'pertalite', status: 'tersedia' },
        { fuel_type: 'pertamax', status: 'tersedia' },
        { fuel_type: 'solar', status: 'kosong' },
      ],
      created_at: iso(25 * MINUTE),
    },
  ]

  return { version: 2, stations, pins, audit }
}

function normalizeStation(station: Station): Station {
  const byType = new Map(station.fuel_stocks.map((item) => [item.fuel_type, item]))
  const fuel_stocks = FUEL_TYPES.map((fuel) => {
    const existing = byType.get(fuel.key)
    return (
      existing ?? {
        fuel_type: fuel.key,
        status: 'unknown' as FuelStatus,
        updated_at: null,
      }
    )
  })
  return {
    ...station,
    district: station.district ?? null,
    latitude: station.latitude ?? null,
    longitude: station.longitude ?? null,
    operational_hours: station.operational_hours ?? null,
    queue_level: station.queue_level ?? 'unknown',
    fuel_stocks,
  }
}

function normalizeState(raw: MockState): MockState {
  return {
    version: 2,
    stations: (raw.stations ?? []).map(normalizeStation),
    pins: raw.pins ?? {},
    audit: (raw.audit ?? []).map((entry, idx) => ({
      ...entry,
      id: entry.id ?? `audit-${idx}`,
      queue_level: entry.queue_level ?? 'unknown',
    })),
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

class MockBackend implements Backend {
  readonly isMock = true
  private readonly storage: StorageLike
  private readonly latencyMs: number
  private readonly listeners = new Set<() => void>()
  private channel: BroadcastChannel | null = null
  private state: MockState

  constructor(options: MockBackendOptions = {}) {
    this.storage = options.storage ?? this.defaultStorage()
    this.latencyMs = options.latencyMs ?? 120
    this.state = this.load(options.seed)

    const useBroadcast = options.broadcast ?? true
    if (useBroadcast && typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(MOCK_CHANNEL_NAME)
      this.channel.onmessage = () => {
        this.state = this.load()
        this.notifyLocal()
      }
    }
  }

  private defaultStorage(): StorageLike {
    if (typeof localStorage !== 'undefined') return localStorage
    return createMemoryStorage()
  }

  private load(seed?: MockState): MockState {
    const raw = this.storage.getItem(MOCK_STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as MockState
        if (parsed && parsed.version === 2) {
          return normalizeState(parsed)
        }
      } catch {
        // rusak, lanjut seed ulang
      }
    }
    const state = seed ? normalizeState(clone(seed)) : buildSeedState()
    this.persist(state)
    return state
  }

  private persist(state: MockState): void {
    this.storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state))
  }

  private save(): void {
    this.persist(this.state)
  }

  private notifyLocal(): void {
    for (const listener of this.listeners) listener()
  }

  private emit(): void {
    this.save()
    this.notifyLocal()
    this.channel?.postMessage({ type: 'change', at: Date.now() })
  }

  private delay(): Promise<void> {
    if (this.latencyMs <= 0) return Promise.resolve()
    return new Promise((resolve) => setTimeout(resolve, this.latencyMs))
  }

  private findPin(stationId: string): MockPin | null {
    return this.state.pins[stationId] ?? null
  }

  private checkPin(stationId: string, pin: string): PinResult {
    const record = this.findPin(stationId)
    if (!record) {
      return { ok: false, error: 'STATION_NOT_FOUND' }
    }

    const now = Date.now()
    const lockedUntil = record.locked_until ? new Date(record.locked_until).getTime() : null

    if (lockedUntil !== null && lockedUntil > now) {
      return {
        ok: false,
        error: 'PIN_LOCKED',
        attempts_left: 0,
        locked_until: record.locked_until,
      }
    }

    if (lockedUntil !== null && lockedUntil <= now) {
      record.failed_attempts = 0
      record.locked_until = null
    }

    if (record.pin === pin) {
      record.failed_attempts = 0
      record.locked_until = null
      return { ok: true }
    }

    record.failed_attempts += 1
    if (record.failed_attempts >= MAX_PIN_ATTEMPTS) {
      record.locked_until = new Date(now + PIN_LOCK_MS).toISOString()
      return {
        ok: false,
        error: 'PIN_LOCKED',
        attempts_left: 0,
        locked_until: record.locked_until,
      }
    }

    return {
      ok: false,
      error: 'PIN_INVALID',
      attempts_left: MAX_PIN_ATTEMPTS - record.failed_attempts,
    }
  }

  async login(input: LoginInput): Promise<AuthUser | null> {
    await this.delay()
    const user = DEMO_USERS.find(
      (item) =>
        item.email.toLowerCase() === input.email.trim().toLowerCase() &&
        item.password === input.password,
    )
    if (!user) return null
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      stationIds: [...user.stationIds],
    }
  }

  async logout(): Promise<void> {
    await this.delay()
  }

  async listStations(): Promise<Station[]> {
    await this.delay()
    return clone(
      this.state.stations
        .filter((station) => station.is_active)
        .sort((a, b) => a.name.localeCompare(b.name, 'id')),
    )
  }

  async getStation(id: string): Promise<Station | null> {
    await this.delay()
    const found = this.state.stations.find(
      (station) => station.id === id && station.is_active,
    )
    return found ? clone(found) : null
  }

  async getStationHistory(
    stationId: string,
    limit = 8,
  ): Promise<PublicStockUpdate[]> {
    await this.delay()
    const entries = this.state.audit
      .filter((entry) => entry.station_id === stationId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, limit)
      .map(({ id, station_id, note, queue_level, changes, created_at }) => ({
        id,
        station_id,
        note,
        queue_level,
        changes,
        created_at,
      }))
    return clone(entries)
  }

  async registerStation(input: RegisterStationInput): Promise<{ id: string }> {
    await this.delay()
    if (!PIN_PATTERN.test(input.pin)) {
      throw new Error('PIN_FORMAT')
    }
    const name = input.name.trim()
    const address = input.address.trim()
    const code = input.code?.trim() ?? ''
    if (name.length < STATION_NAME_MIN_LENGTH || name.length > STATION_NAME_MAX_LENGTH) {
      throw new Error('NAME_INVALID')
    }
    if (
      address.length < STATION_ADDRESS_MIN_LENGTH ||
      address.length > STATION_ADDRESS_MAX_LENGTH
    ) {
      throw new Error('ADDRESS_INVALID')
    }
    if (code.length > STATION_CODE_MAX_LENGTH) {
      throw new Error('CODE_INVALID')
    }

    const id = createId()
    const now = new Date().toISOString()
    const station: Station = {
      id,
      name,
      address,
      code: code.length > 0 ? code : null,
      district: input.district?.trim() || null,
      operational_hours: input.operationalHours?.trim() || '06.00 – 22.00 WITA',
      latitude:
        typeof input.latitude === 'number' && Number.isFinite(input.latitude)
          ? input.latitude
          : null,
      longitude:
        typeof input.longitude === 'number' && Number.isFinite(input.longitude)
          ? input.longitude
          : null,
      queue_level: 'unknown',
      verification_status: 'pending',
      is_active: true,
      note_text: null,
      note_at: null,
      created_at: now,
      fuel_stocks: allStocks('unknown', null),
    }

    this.state.stations.push(station)
    this.state.pins[id] = { pin: input.pin, failed_attempts: 0, locked_until: null }
    this.emit()
    return { id }
  }

  async adminUpdateStation(
    stationId: string,
    input: AdminUpdateStationInput,
  ): Promise<void> {
    await this.delay()
    const station = this.state.stations.find((item) => item.id === stationId)
    if (!station) throw new Error('STATION_NOT_FOUND')

    if (input.name !== undefined) {
      const name = input.name.trim()
      if (
        name.length < STATION_NAME_MIN_LENGTH ||
        name.length > STATION_NAME_MAX_LENGTH
      ) {
        throw new Error('NAME_INVALID')
      }
      station.name = name
    }
    if (input.address !== undefined) {
      const address = input.address.trim()
      if (
        address.length < STATION_ADDRESS_MIN_LENGTH ||
        address.length > STATION_ADDRESS_MAX_LENGTH
      ) {
        throw new Error('ADDRESS_INVALID')
      }
      station.address = address
    }
    if (input.code !== undefined) {
      const code = input.code?.trim() ?? ''
      if (code.length > STATION_CODE_MAX_LENGTH) throw new Error('CODE_INVALID')
      station.code = code.length > 0 ? code : null
    }
    if (input.district !== undefined) {
      station.district = input.district?.trim() || null
    }
    if (input.operationalHours !== undefined) {
      station.operational_hours = input.operationalHours?.trim() || null
    }
    if (input.latitude !== undefined) {
      station.latitude =
        typeof input.latitude === 'number' && Number.isFinite(input.latitude)
          ? input.latitude
          : null
    }
    if (input.longitude !== undefined) {
      station.longitude =
        typeof input.longitude === 'number' && Number.isFinite(input.longitude)
          ? input.longitude
          : null
    }
    this.save()
    this.emit()
  }

  async adminDeleteStation(stationId: string): Promise<void> {
    await this.delay()
    const index = this.state.stations.findIndex((item) => item.id === stationId)
    if (index === -1) throw new Error('STATION_NOT_FOUND')
    // Hapus stasiun + data turunannya (PIN dan riwayat pembaruan).
    this.state.stations.splice(index, 1)
    delete this.state.pins[stationId]
    this.state.audit = this.state.audit.filter((e) => e.station_id !== stationId)
    this.save()
    this.emit()
  }

  async verifyStationPin(stationId: string, pin: string): Promise<VerifyResult> {
    await this.delay()
    const exists = this.state.stations.some(
      (station) => station.id === stationId && station.is_active,
    )
    if (!exists) {
      return { ok: false, error: 'STATION_NOT_FOUND' }
    }
    const result = this.checkPin(stationId, pin)
    this.save()
    return result
  }

  async changeStationPin(
    stationId: string,
    currentPin: string,
    newPin: string,
  ): Promise<PinResult> {
    await this.delay()
    if (!PIN_PATTERN.test(newPin)) {
      return { ok: false, error: 'PIN_FORMAT' }
    }
    const exists = this.state.stations.some(
      (station) => station.id === stationId && station.is_active,
    )
    if (!exists) {
      return { ok: false, error: 'STATION_NOT_FOUND' }
    }
    const check = this.checkPin(stationId, currentPin)
    if (!check.ok) {
      this.save()
      return check
    }
    const record = this.findPin(stationId)
    if (!record) return { ok: false, error: 'STATION_NOT_FOUND' }
    record.pin = newPin
    record.failed_attempts = 0
    record.locked_until = null
    this.emit()
    return { ok: true }
  }

  async updateStock(input: UpdateStockInput): Promise<UpdateResult> {
    await this.delay()
    const station = this.state.stations.find(
      (item) => item.id === input.stationId && item.is_active,
    )
    if (!station) {
      return { ok: false, error: 'STATION_NOT_FOUND' }
    }

    const check = this.checkPin(input.stationId, input.pin)
    if (!check.ok) {
      this.save()
      return check
    }

    return this.applyStockUpdate(input)
  }

  /** Pembaruan stok oleh admin: tanpa PIN, tanpa batas kuota petugas. */
  async adminUpdateStock(input: AdminUpdateStockInput): Promise<UpdateResult> {
    await this.delay()
    return this.applyStockUpdate(input)
  }

  private async applyStockUpdate(
    input: AdminUpdateStockInput,
  ): Promise<UpdateResult> {
    if (input.staffName.trim().length === 0) {
      throw new Error('STAFF_NAME_REQUIRED')
    }
    if (input.note && input.note.length > NOTE_MAX_LENGTH) {
      throw new Error('NOTE_TOO_LONG')
    }

    const station = this.state.stations.find(
      (item) => item.id === input.stationId && item.is_active,
    )
    if (!station) {
      return { ok: false, error: 'STATION_NOT_FOUND' }
    }

    const allowed = new Set<string>(SELECTABLE_STATUSES)
    const now = new Date().toISOString()
    let updated = 0
    const applied: UpdateStockItem[] = []

    for (const item of input.items) {
      if (!allowed.has(item.status)) continue
      const target = station.fuel_stocks.find((fuel) => fuel.fuel_type === item.fuel_type)
      if (!target) continue
      target.status = item.status
      target.updated_at = now
      updated += 1
      applied.push({ fuel_type: item.fuel_type, status: item.status })
    }

    if (updated === 0) {
      throw new Error('NO_ITEMS')
    }

    const note = input.note?.trim() ?? ''
    station.note_text = note.length > 0 ? note.slice(0, NOTE_MAX_LENGTH) : null
    station.note_at = now

    if (
      input.queueLevel &&
      (SELECTABLE_QUEUE_LEVELS as readonly string[]).includes(input.queueLevel)
    ) {
      station.queue_level = input.queueLevel
    } else if (input.queueLevel === 'unknown') {
      station.queue_level = 'unknown'
    }

    this.state.audit.push({
      id: createId(),
      station_id: station.id,
      staff_name: input.staffName.trim(),
      note: station.note_text,
      queue_level: station.queue_level,
      changes: applied,
      created_at: now,
    })

    this.emit()
    return { ok: true, updated }
  }

  async listAdminStations(): Promise<AdminStation[]> {
    await this.delay()
    return clone(
      this.state.stations
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'id'))
        .map((station) => {
          const pin = this.findPin(station.id)
          return {
            ...station,
            failed_attempts: pin?.failed_attempts ?? 0,
            locked_until: pin?.locked_until ?? null,
          }
        }),
    )
  }

  async adminSetVerification(
    stationId: string,
    status: VerificationStatus,
  ): Promise<void> {
    await this.delay()
    const station = this.state.stations.find((item) => item.id === stationId)
    if (!station) throw new Error('STATION_NOT_FOUND')
    station.verification_status = status
    this.emit()
  }

  async adminSetActive(stationId: string, isActive: boolean): Promise<void> {
    await this.delay()
    const station = this.state.stations.find((item) => item.id === stationId)
    if (!station) throw new Error('STATION_NOT_FOUND')
    station.is_active = isActive
    this.emit()
  }

  async adminResetPin(stationId: string, newPin: string): Promise<void> {
    await this.delay()
    if (!PIN_PATTERN.test(newPin)) throw new Error('PIN_FORMAT')
    const pin = this.findPin(stationId)
    if (!pin) throw new Error('STATION_NOT_FOUND')
    pin.pin = newPin
    pin.failed_attempts = 0
    pin.locked_until = null
    this.emit()
  }

  async adminUnlockPin(stationId: string): Promise<void> {
    await this.delay()
    const pin = this.findPin(stationId)
    if (!pin) throw new Error('STATION_NOT_FOUND')
    pin.failed_attempts = 0
    pin.locked_until = null
    this.emit()
  }

  subscribe(onChange: () => void): Unsubscribe {
    this.listeners.add(onChange)
    return () => {
      this.listeners.delete(onChange)
    }
  }

  close(): void {
    this.channel?.close()
    this.channel = null
  }
}

export function createMockBackend(options: MockBackendOptions = {}): Backend {
  return new MockBackend(options)
}

export type { MockState }
