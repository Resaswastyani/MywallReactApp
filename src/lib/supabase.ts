import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// NEXT_PUBLIC_* values are inlined at build time, so they work in the browser too.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

type WallClient = SupabaseClient<Database>;

let browserClient: WallClient | null = null;

/**
 * Returns a typed Supabase client. The browser shares one client (and one
 * realtime socket); the server gets a fresh, session-less client per call.
 */
export function getSupabase(): WallClient {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  if (typeof window === "undefined") {
    return createClient<Database>(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  browserClient ??= createClient<Database>(supabaseUrl, supabaseKey);
  return browserClient;
}
