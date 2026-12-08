import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** True bila URL dan publishable key Supabase tersedia di environment. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

/**
 * Klien Supabase memakai publishable key saja.
 * Secret key (sb_secret_...) tidak boleh pernah masuk ke bundel browser.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseKey as string)
  : null
