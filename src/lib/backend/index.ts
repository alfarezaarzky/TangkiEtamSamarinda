import { isSupabaseConfigured, supabase } from '../supabase'
import { createMockBackend } from './mock-backend'
import { createSupabaseBackend } from './supabase-backend'
import type { Backend } from './types'

let backend: Backend | null = null

/**
 * Backend tunggal untuk aplikasi. Bila kredensial Supabase tersedia di
 * environment, dipakai Supabase; selain itu mode demo lokal (mock).
 */
export function getBackend(): Backend {
  if (!backend) {
    backend =
      isSupabaseConfigured && supabase
        ? createSupabaseBackend(supabase)
        : createMockBackend()
  }
  return backend
}

export function isMockMode(): boolean {
  return !isSupabaseConfigured
}

export type {
  AdminStation,
  AdminUpdateStockInput,
  AuthUser,
  Backend,
  FuelStock,
  LoginInput,
  PinResult,
  PublicStockUpdate,
  RegisterStationInput,
  Station,
  UpdateResult,
  UpdateStockInput,
  UpdateStockItem,
  UserRole,
  VerifyResult,
} from './types'
