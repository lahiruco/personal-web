'use client';

import { useState } from 'react';
import { MailCheck, Send } from 'lucide-react';
import { rememberLang, T, useLang, usePath, useT } from '@/i18n/client';
import { useAccount } from '@/torquelab/hooks/useAccount';
import { Button } from '@/torquelab/components/ui';

/** Email-only sign-in: TorqueLab sends a one-time link, no password. */
export function SignInForm({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const { sendSignInLink } = useAccount();
  // The link in the email uses the plain address, the one Supabase allows; the remembered language then leads back to /si.
  const pathname = usePath();
  const lang = useLang();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; error: string }>({ kind: 'idle' });

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: 'sending' });
    if (lang === 'si') rememberLang(lang);
    const r = await sendSignInLink(email, pathname);
    setState(r.ok ? { kind: 'sent' } : { kind: 'error', error: r.error });
  };

  if (state.kind === 'sent')
    return (
      <div className="flex items-start gap-3 border border-tl-green/40 bg-tl-green/[0.06] px-3.5 py-3 text-[12.5px] text-tl-green">
        <MailCheck size={16} className="mt-0.5 shrink-0" />
        <div>
          <div>{t('Check your inbox — a sign-in link is on its way.')}</div>
          <div className="mt-1 text-tl-muted">
            <T>Open it in this browser to finish signing in. It expires after a short time.{' '}</T>
            <button type="button" className="text-tl-cyan underline decoration-tl-cyan/40 underline-offset-2 hover:decoration-tl-cyan" onClick={() => setState({ kind: 'idle' })}>
              {t('Use a different email')}
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <form onSubmit={send} className="space-y-2">
      <div className={compact ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2 sm:flex-row'}>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('you@example.com')}
          aria-label={t('Email address')}
          className={compact ? 'tl-input min-w-0 flex-1' : 'tl-input min-w-0 sm:flex-1'}
        />
        <Button type="submit" variant="primary" disabled={state.kind === 'sending' || !email.trim()}>
          <Send size={13} /> {t(state.kind === 'sending' ? 'Sending…' : 'Email me a link')}
        </Button>
      </div>
      {state.kind === 'error' && <p className="text-[12px] text-tl-red">{t(state.error)}</p>}
    </form>
  );
}
