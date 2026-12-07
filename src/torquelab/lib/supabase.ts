'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * TorqueLab's browser Supabase client, or null when the site has no Supabase
 * settings (then TorqueLab works signed-out only). Only the public URL and
 * anon key are used here; what each user can read or write is enforced by
 * row-level security in the database.
 */
let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (typeof window === 'undefined') return null;
  if (client !== undefined) return client;
  // The client wants the project's base URL; tolerate one copied with the REST path on the end.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client =
    url && key
      ? createClient(url, key, {
          auth: {
            flowType: 'pkce',
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            // Its own slot, so TorqueLab's sign-in never mixes with another app on this site.
            storageKey: 'torquelab:auth',
          },
        })
      : null;
  return client;
}
