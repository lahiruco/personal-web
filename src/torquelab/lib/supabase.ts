'use client';

import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * TorqueLab's browser Supabase client. Only the public URL and the public
 * (anon / publishable) key are used here; what each user can read or write
 * is enforced by row-level security in the database.
 *
 * The library is loaded on demand: signed-out visitors who never ask for a
 * sign-in link don't download it at all.
 */

/** Where the session is kept — its own slot, so it never mixes with another app on this site. */
export const AUTH_STORAGE_KEY = 'torquelab:auth';

function config(): { url: string; key: string } | null {
  // The client wants the project's base URL; tolerate one copied with the REST path on the end.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
  // Supabase now calls the public key "publishable" and its Next.js guide names the variable
  // NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; the older ANON_KEY name works too. Each is written out
  // in full so Next.js can inline it at build time.
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)?.trim();
  return url && key ? { url, key } : null;
}

/** Whether this site has Supabase settings at all (without loading anything). */
export const supabaseConfigured = () => config() !== null;

let pending: Promise<SupabaseClient | null> | null = null;

export function loadSupabase(): Promise<SupabaseClient | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  pending ??= (async () => {
    const cfg = config();
    if (!cfg) return null;
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(cfg.url, cfg.key, {
      auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: AUTH_STORAGE_KEY },
    });
  })().catch(() => {
    pending = null; // e.g. offline: let a later attempt retry
    return null;
  });
  return pending;
}

/**
 * Whether the client is needed on this page load: a saved session to
 * restore, or a sign-in link being opened (`?code=`).
 */
export function needsSupabaseNow(): boolean {
  try {
    if (window.localStorage.getItem(AUTH_STORAGE_KEY)) return true;
  } catch {
    /* storage blocked: fall through */
  }
  return new URLSearchParams(window.location.search).has('code');
}
