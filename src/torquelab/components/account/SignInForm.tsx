'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MailCheck, Send } from 'lucide-react';
import { useAccount } from '@/torquelab/hooks/useAccount';
import { Button } from '@/torquelab/components/ui';

/** Email-only sign-in: TorqueLab sends a one-time link, no password. */
export function SignInForm({ compact = false }: { compact?: boolean }) {
  const { sendSignInLink } = useAccount();
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; error: string }>({ kind: 'idle' });

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: 'sending' });
    const r = await sendSignInLink(email, pathname);
    setState(r.ok ? { kind: 'sent' } : { kind: 'error', error: r.error });
  };

  if (state.kind === 'sent')
    return (
      <div className="flex items-start gap-3 border border-tl-green/40 bg-tl-green/[0.06] px-3.5 py-3 text-[12.5px] text-tl-green">
        <MailCheck size={16} className="mt-0.5 shrink-0" />
        <div>
          <div>Check your inbox — a sign-in link is on its way.</div>
          <div className="mt-1 text-tl-muted">
            Open it in this browser to finish signing in. It expires after a short time.{' '}
            <button type="button" className="text-tl-cyan underline decoration-tl-cyan/40 underline-offset-2 hover:decoration-tl-cyan" onClick={() => setState({ kind: 'idle' })}>
              Use a different email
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
          placeholder="you@example.com"
          aria-label="Email address"
          className={compact ? 'tl-input min-w-0 flex-1' : 'tl-input min-w-0 sm:flex-1'}
        />
        <Button type="submit" variant="primary" disabled={state.kind === 'sending' || !email.trim()}>
          <Send size={13} /> {state.kind === 'sending' ? 'Sending…' : 'Email me a link'}
        </Button>
      </div>
      {state.kind === 'error' && <p className="text-[12px] text-tl-red">{state.error}</p>}
    </form>
  );
}
