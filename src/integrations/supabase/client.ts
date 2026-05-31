import { createClient } from "@supabase/supabase-js"

let supabaseClient: ReturnType<typeof createClient> | null = null

export function getSupabase(): ReturnType<typeof createClient> {
  if (supabaseClient) return supabaseClient

  const url = import.meta.env.VITE_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error("Supabase credentials not configured. Check .env file.")
  }

  supabaseClient = createClient(url, anonKey)
  return supabaseClient
}

export function createServerClient(url: string, anonKey: string) {
  return createClient(url, anonKey)
}
