'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase } from '@/torquelab/lib/supabase';

export type AccountStatus = 'unavailable' | 'loading' | 'signedOut' | 'signedIn';

export interface AccountUser {
  id: string;
  email: string;
}

interface AccountValue {
  /** 'unavailable' when the site has no Supabase settings */
  status: AccountStatus;
  user: AccountUser | null;
  client: SupabaseClient | null;
  /** A problem with a sign-in link the user just opened (expired, already used…) */
  linkError: string | null;
  clearLinkError: () => void;
  /** Email a one-time sign-in link that returns to `returnPath` */
  sendSignInLink: (email: string, returnPath: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signOut: () => Promise<void>;
}

const AccountContext = createContext<AccountValue | null>(null);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reads (and removes) an error Supabase put in the URL after a failed sign-in link. */
function takeLinkError(): string | null {
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  const desc = url.searchParams.get('error_description') ?? hash.get('error_description');
  const code = url.searchParams.get('error_code') ?? hash.get('error_code');
  if (!desc && !code) return null;
  for (const k of ['error', 'error_code', 'error_description']) url.searchParams.delete(k);
  if (hash.has('error') || hash.has('error_code')) url.hash = '';
  window.history.replaceState(window.history.state, '', url.toString());
  if (code === 'otp_expired') return 'That sign-in link has expired or was already used. Send yourself a new one.';
  return `Sign-in didn’t complete: ${desc ?? code}.`;
}

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => getSupabase());
  const [status, setStatus] = useState<AccountStatus>('loading');
  const [user, setUser] = useState<AccountUser | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    const db = getSupabase();
    if (!db) {
      setStatus('unavailable');
      return;
    }
    setLinkError(takeLinkError());
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? '' } : null);
      setStatus(u ? 'signedIn' : 'signedOut');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const sendSignInLink = useCallback<AccountValue['sendSignInLink']>(
    async (email, returnPath) => {
      const db = getSupabase();
      if (!db) return { ok: false, error: 'Accounts aren’t available on this site.' };
      const address = email.trim();
      if (!EMAIL.test(address)) return { ok: false, error: 'Enter a valid email address.' };
      const path = returnPath.startsWith('/torquelab') ? returnPath : '/torquelab';
      const { error } = await db.auth.signInWithOtp({
        email: address,
        options: { emailRedirectTo: `${window.location.origin}${path}`, shouldCreateUser: true },
      });
      if (!error) return { ok: true };
      if (error.status === 429 || /rate limit/i.test(error.message))
        return { ok: false, error: 'Too many sign-in emails were sent. Wait a few minutes, then try again.' };
      return { ok: false, error: error.message || 'Couldn’t send the sign-in link.' };
    },
    [],
  );

  const signOut = useCallback(async () => {
    await getSupabase()?.auth.signOut();
  }, []);

  const value = useMemo<AccountValue>(
    () => ({ status, user, client, linkError, clearLinkError: () => setLinkError(null), sendSignInLink, signOut }),
    [status, user, client, linkError, sendSignInLink, signOut],
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountValue {
  const v = useContext(AccountContext);
  if (!v) throw new Error('useAccount must be used inside AccountProvider');
  return v;
}
