'use client';

import { Link, useT } from '@/i18n/client';
import { LogIn, UserRound } from 'lucide-react';
import { useAccount } from '@/torquelab/hooks/useAccount';
import { cn } from '@/torquelab/lib/cn';

/** Top-bar account status: a sign-in link, or who is signed in. Both open Settings. Only the icon fits on a phone. */
export function AccountChip({ className }: { className?: string }) {
  const t = useT();
  const { status, user } = useAccount();
  if (status === 'unavailable' || status === 'loading') return null;
  const signedIn = status === 'signedIn' && user;
  const label = signedIn ? user.email : t('Sign in');
  return (
    <Link
      href="/torquelab/settings#account"
      aria-label={label}
      title={t(signedIn ? `Signed in as ${user.email} — projects are saved to your account` : 'Sign in to keep your projects in your account')}
      className={cn(
        'h-9 min-w-[36px] max-w-[200px] items-center justify-center gap-2 border px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors',
        signedIn ? 'border-tl-cyan/40 text-tl-cyan hover:bg-tl-cyan/[0.06]' : 'border-tl-line text-tl-dim hover:text-tl-fg',
        className,
      )}
    >
      {signedIn ? <UserRound size={13} className="shrink-0" /> : <LogIn size={13} className="shrink-0" />}
      <span className={cn('truncate max-sm:hidden', signedIn && 'normal-case tracking-normal text-[12px] font-medium')}>{label}</span>
    </Link>
  );
}
