import type { SupabaseClient } from '@supabase/supabase-js'
import { FUEL_TYPES } from '../constants'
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

const STATION_SELECT =
  'id,name,code,address,district,latitude,longitude,operational_hours,queue_level,verification_status,is_active,note_text,note_at,created_at,fuel_stocks(fuel_type,status,updated_at)'

interface RawFuelStock {
  fuel_type: string
  status: string
  updated_at: string | null
}

interface RawStation {
  id: string
  name: string
  code: string | null
  address: string
  district: string | null
  latitude: number | null
  longitude: number | null
  operational_hours: string | null
  queue_level: string | null
  verification_status: string
  is_active: boolean
  note_text: string | null
  note_at: string | null
  created_at: string
  fuel_stocks: RawFuelStock[] | null
}

interface RawAdminStation extends RawStation {
  failed_attempts: number
  locked_until: string | null
}

interface RawPublicHistory {
  id: string
  station_id: string
  note: string | null
  queue_level: string | null
  changes: UpdateStockItem[] | null
  created_at: string
}

function toFuelStock(raw: RawFuelStock): FuelStock {
  return {
    fuel_type: raw.fuel_type as FuelType,
    status: raw.status as FuelStatus,
    updated_at: raw.updated_at,
  }
}

function toStation(raw: RawStation): Station {
  const stocks = (raw.fuel_stocks ?? []).map(toFuelStock)
  const order = new Map(FUEL_TYPES.map((fuel, index) => [fuel.key, index]))
  stocks.sort((a, b) => (order.get(a.fuel_type) ?? 0) - (order.get(b.fuel_type) ?? 0))
  return {
    id: raw.id,
    name: raw.name,
    code: raw.code,
    address: raw.address,
    district: raw.district ?? null,
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
    operational_hours: raw.operational_hours ?? null,
    queue_level: (raw.queue_level as QueueLevel | null) ?? 'unknown',
    verification_status: raw.verification_status as VerificationStatus,
    is_active: raw.is_active,
    note_text: raw.note_text,
    note_at: raw.note_at,
    created_at: raw.created_at,
    fuel_stocks: stocks,
  }
}

class SupabaseBackend implements Backend {
  readonly isMock = false
  private readonly client: SupabaseClient

  constructor(client: SupabaseClient) {
    this.client = client
  }

  /**
   * Login memakai akun Supabase. Peran dan daftar SPBU petugas diambil dari
   * app_metadata pengguna (lihat README: atur role = 'admin' | 'staff' dan
   * station_ids untuk petugas).
   */
  async login(input: LoginInput): Promise<AuthUser | null> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    })
    if (error || !data.user) return null
    const meta = (data.user.app_metadata ?? {}) as {
      role?: string
      station_ids?: string[]
      name?: string
    }
    return {
      id: data.user.id,
      name: meta.name ?? data.user.email?.split('@')[0] ?? 'Pengguna',
      email: data.user.email ?? input.email.trim(),
      role: meta.role === 'staff' ? 'staff' : 'admin',
      stationIds: Array.isArray(meta.station_ids) ? meta.station_ids : [],
    }
  }

  async logout(): Promise<void> {
    await this.client.auth.signOut()
  }

  async listStations(): Promise<Station[]> {
    const { data, error } = await this.client
      .from('stations')
      .select(STATION_SELECT)
      .order('name')

    if (error) throw new Error(error.message)
    return ((data ?? []) as unknown as RawStation[]).map(toStation)
  }

  async getStation(id: string): Promise<Station | null> {
    const { data, error } = await this.client
      .from('stations')
      .select(STATION_SELECT)
      .eq('id', id)
      .maybeSingle()

    if (error) throw new Error(error.message)
    if (!data) return null
    return toStation(data as unknown as RawStation)
  }

  async getStationHistory(
    stationId: string,
    limit = 8,
  ): Promise<PublicStockUpdate[]> {
    const { data, error } = await this.client.rpc('get_station_public_history', {
      p_station_id: stationId,
      p_limit: limit,
    })

    if (error) return []
    return ((data ?? []) as unknown as RawPublicHistory[]).map((item) => ({
      id: item.id,
      station_id: item.station_id,
      note: item.note,
      queue_level: (item.queue_level as QueueLevel | null) ?? 'unknown',
      changes: item.changes ?? [],
      created_at: item.created_at,
    }))
  }

  async registerStation(input: RegisterStationInput): Promise<{ id: string }> {
    const { data, error } = await this.client.rpc('register_station', {
      p_name: input.name.trim(),
      p_address: input.address.trim(),
      p_code: input.code?.trim() || null,
      p_pin: input.pin,
      p_district: input.district?.trim() || null,
      p_operational_hours: input.operationalHours?.trim() || null,
      p_latitude: input.latitude ?? null,
      p_longitude: input.longitude ?? null,
    })

    if (error) throw new Error(error.message)
    return { id: data as string }
  }

  async adminUpdateStation(
    stationId: string,
    input: AdminUpdateStationInput,
  ): Promise<void> {
    // Kolom null = "tidak diubah" di RPC; kirim null bila field tak disertakan.
    const { error } = await this.client.rpc('admin_update_station', {
      p_station_id: stationId,
      p_name: input.name !== undefined ? input.name.trim() : null,
      p_address: input.address !== undefined ? input.address.trim() : null,
      p_code: input.code !== undefined ? input.code?.trim() || null : null,
      p_district: input.district !== undefined ? input.district?.trim() || null : null,
      p_operational_hours:
        input.operationalHours !== undefined
          ? input.operationalHours?.trim() || null
          : null,
      p_latitude: input.latitude !== undefined ? input.latitude : null,
      p_longitude: input.longitude !== undefined ? input.longitude : null,
    })
    if (error) throw new Error(error.message)
  }

  async adminDeleteStation(stationId: string): Promise<void> {
    // Riwayat & foto ikut terhapus lewat ON DELETE CASCADE di skema SQL;
    // cukup hapus baris stasiunnya.
    const { error } = await this.client.from('stations').delete().eq('id', stationId)
    if (error) throw new Error(error.message)
  }

  async verifyStationPin(stationId: string, pin: string): Promise<VerifyResult> {
    const { data, error } = await this.client.rpc('verify_station_pin', {
      p_station_id: stationId,
      p_pin: pin,
    })

    if (error) throw new Error(error.message)
    return data as VerifyResult
  }

  async changeStationPin(
    stationId: string,
    currentPin: string,
    newPin: string,
  ): Promise<PinResult> {
    const { data, error } = await this.client.rpc('change_station_pin', {
      p_station_id: stationId,
      p_current_pin: currentPin,
      p_new_pin: newPin,
    })

    if (error) throw new Error(error.message)
    return data as PinResult
  }

  async updateStock(input: UpdateStockInput): Promise<UpdateResult> {
    const { data, error } = await this.client.rpc('update_stock', {
      p_station_id: input.stationId,
      p_pin: input.pin,
      p_staff_name: input.staffName.trim(),
      p_note: input.note?.trim() || null,
      p_items: input.items,
      p_queue_level: input.queueLevel ?? 'unknown',
    })

    if (error) throw new Error(error.message)
    return data as UpdateResult
  }

  /** Pembaruan stok oleh admin (RPC admin_update_stock, tanpa PIN SPBU). */
  async adminUpdateStock(input: AdminUpdateStockInput): Promise<UpdateResult> {
    const { data, error } = await this.client.rpc('admin_update_stock', {
      p_station_id: input.stationId,
      p_staff_name: input.staffName.trim(),
      p_note: input.note?.trim() || null,
      p_items: input.items,
      p_queue_level: input.queueLevel ?? 'unknown',
    })

    if (error) throw new Error(error.message)
    return data as UpdateResult
  }

  async listAdminStations(): Promise<AdminStation[]> {
    const { data, error } = await this.client.rpc('admin_list_stations')
    if (error) throw new Error(error.message)
    return ((data ?? []) as unknown as RawAdminStation[]).map((raw) => ({
      ...toStation(raw),
      failed_attempts: raw.failed_attempts ?? 0,
      locked_until: raw.locked_until ?? null,
    }))
  }

  async adminSetVerification(
    stationId: string,
    status: VerificationStatus,
  ): Promise<void> {
    const { error } = await this.client.rpc('admin_set_verification', {
      p_station_id: stationId,
      p_status: status,
    })
    if (error) throw new Error(error.message)
  }

  async adminSetActive(stationId: string, isActive: boolean): Promise<void> {
    const { error } = await this.client.rpc('admin_set_active', {
      p_station_id: stationId,
      p_is_active: isActive,
    })
    if (error) throw new Error(error.message)
  }

  async adminResetPin(stationId: string, newPin: string): Promise<void> {
    const { error } = await this.client.rpc('admin_reset_pin', {
      p_station_id: stationId,
      p_new_pin: newPin,
    })
    if (error) throw new Error(error.message)
  }

  async adminUnlockPin(stationId: string): Promise<void> {
    const { error } = await this.client.rpc('admin_unlock_pin', {
      p_station_id: stationId,
    })
    if (error) throw new Error(error.message)
  }

  subscribe(onChange: () => void): Unsubscribe {
    const channel = this.client
      .channel('siaga-bbm-stations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'stations' },
        () => onChange(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fuel_stocks' },
        () => onChange(),
      )
      .subscribe()

    return () => {
      void this.client.removeChannel(channel)
    }
  }
}

export function createSupabaseBackend(client: SupabaseClient): Backend {
  return new SupabaseBackend(client)
}
