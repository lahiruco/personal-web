'use client';

import { useState } from 'react';
import { Cloud, LogOut } from 'lucide-react';
import { useT } from '@/i18n/client';
import { useAccount } from '@/torquelab/hooks/useAccount';
import { Button, ButtonLink, Panel, Tag } from '@/torquelab/components/ui';
import { Notice } from '@/torquelab/components/projects/bits';
import { SignInForm } from './SignInForm';

/** Settings › Account: sign in with an emailed link, see who's signed in, sign out. */
export function AccountPanel() {
  const t = useT();
  const { status, user, linkError, clearLinkError, signOut } = useAccount();
  const [busy, setBusy] = useState(false);

  return (
    <div id="account" className="scroll-mt-6">
      <Panel title="Account" code="ACC" actions={status === 'signedIn' ? <Tag tone="cyan">{t('Signed in')}</Tag> : null}>
        <div className="space-y-4">
          <Notice notice={linkError ? { tone: 'amber', text: linkError } : null} onClose={clearLinkError} />
          {status === 'unavailable' ? (
            <p className="text-[13px] text-tl-muted">{t('Accounts aren’t available on this site, so projects are kept in this browser.')}</p>
          ) : status === 'loading' ? (
            <p className="text-[13px] text-tl-dim">{t('Checking sign-in…')}</p>
          ) : status === 'signedIn' && user ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <Cloud size={18} className="text-tl-cyan" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] text-tl-fg">{user.email}</div>
                  <div className="text-[12px] text-tl-muted">{t('My Projects are saved to this account and available wherever you sign in.')}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href="/torquelab/projects">{t('Open My Projects')}</ButtonLink>
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    await signOut();
                    setBusy(false);
                  }}
                >
                  <LogOut size={13} /> {t('Sign out')}
                </Button>
              </div>
              <p className="text-[11.5px] text-tl-dim">
                {t('Signing out keeps everything in your account. This browser then shows its own projects again. Engines, calibrations and settings stay in this browser either way.')}
              </p>
            </>
          ) : (
            <>
              <p className="text-[13px] leading-relaxed text-tl-muted">
                {t('Sign in to keep My Projects in your account and open them on any device. There’s no password: enter your email and TorqueLab sends you a one-time link. Everything else works without an account.')}
              </p>
              <SignInForm />
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
