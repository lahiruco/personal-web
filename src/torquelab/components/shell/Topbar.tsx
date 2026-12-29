'use client';

import { usePath, useT } from '@/i18n/client';
import { LanguageSwitch } from '@/i18n/LanguageSwitch';
import { Menu } from 'lucide-react';
import { moduleForPath } from '@/torquelab/lib/navigation';
import { ModeSwitch } from './ModeSwitch';
import { LogoMark } from './Logo';
import { SimStatusChip } from './SimStatusChip';
import { AccountChip } from '@/torquelab/components/account/AccountChip';

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const t = useT();
  const pathname = usePath();
  const mod = moduleForPath(pathname);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-tl-line bg-tl-bg/85 px-4 backdrop-blur sm:gap-3 md:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label={t('Open navigation')}
        className="-ml-1 flex h-9 w-9 items-center justify-center border border-tl-line text-tl-muted hover:text-tl-fg lg:hidden"
      >
        <Menu size={17} />
      </button>
      <LogoMark className="h-7 w-7 lg:hidden" />

      <div className="flex min-w-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
        <span className="hidden text-tl-dim sm:inline">{t('TorqueLab')}</span>
        <span className="hidden text-tl-line2 sm:inline">/</span>
        <span className="tl-num text-tl-cyan">{t(mod?.code ?? '404')}</span>
        <span className="truncate text-tl-fg">{t(mod?.label ?? 'Page not found')}</span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <SimStatusChip className="hidden md:flex" />
        <ModeSwitch className="hidden sm:inline-flex" />
        <AccountChip className="flex" />
        <LanguageSwitch />
      </div>
    </header>
  );
}
