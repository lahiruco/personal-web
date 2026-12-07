'use client';

import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { moduleForPath } from '@/torquelab/lib/navigation';
import { ModeSwitch } from './ModeSwitch';
import { LogoMark } from './Logo';

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const mod = moduleForPath(pathname);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-tl-line bg-tl-bg/85 px-4 backdrop-blur md:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation"
        className="-ml-1 flex h-9 w-9 items-center justify-center border border-tl-line text-tl-muted hover:text-tl-fg lg:hidden"
      >
        <Menu size={17} />
      </button>
      <LogoMark className="h-7 w-7 lg:hidden" />

      <div className="flex min-w-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
        <span className="hidden text-tl-dim sm:inline">TorqueLab</span>
        <span className="hidden text-tl-line2 sm:inline">/</span>
        <span className="tl-num text-tl-cyan">{mod.code}</span>
        <span className="truncate text-tl-fg">{mod.label}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div
          className="hidden items-center gap-2 border border-tl-line px-2.5 h-9 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-tl-dim md:flex"
          title="The engine simulation runtime arrives in milestone 2"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-tl-dim" aria-hidden />
          Sim offline
        </div>
        <ModeSwitch className="hidden sm:inline-flex" />
      </div>
    </header>
  );
}
