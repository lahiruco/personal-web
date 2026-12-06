'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { NAV_MODULES, moduleForPath } from '@/torquelab/lib/navigation';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { deriveEngineFigures } from '@/torquelab/engine';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Logo } from './Logo';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = moduleForPath(pathname);
  const { engine } = useTorqueLab();
  const d = deriveEngineFigures(engine);

  return (
    <div className="flex h-full flex-col border-r border-tl-line bg-tl-panel">
      <div className="flex h-14 shrink-0 items-center border-b border-tl-line px-4">
        <Link href="/torquelab" onClick={onNavigate} aria-label="TorqueLab dashboard">
          <Logo />
        </Link>
      </div>

      <nav aria-label="TorqueLab modules" className="flex-1 overflow-y-auto py-3">
        <div className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-tl-dim">Modules</div>
        <ul>
          {NAV_MODULES.map((m) => {
            const isActive = m.id === active.id;
            const Icon = m.icon;
            return (
              <li key={m.id}>
                <Link
                  href={m.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group relative flex h-10 items-center gap-3 px-4 text-[13px] transition-colors',
                    isActive ? 'bg-tl-hover text-tl-fg' : 'text-tl-muted hover:bg-tl-raised hover:text-tl-fg',
                  )}
                >
                  <span
                    className={cn(
                      'absolute inset-y-1.5 left-0 w-[2px] transition-colors',
                      isActive ? 'bg-tl-cyan' : 'bg-transparent',
                    )}
                    aria-hidden
                  />
                  <span className={cn('tl-num w-4 text-[11px]', isActive ? 'text-tl-cyan' : 'text-tl-dim')}>
                    {m.code}
                  </span>
                  <Icon size={16} className={cn(isActive ? 'text-tl-cyan' : 'text-tl-dim group-hover:text-tl-steel')} />
                  <span className="flex-1 truncate font-medium">{m.label}</span>
                  {m.status === 'planned' && (
                    <span className="tl-num text-[10px] font-semibold tracking-wider text-tl-dim" title={`Scheduled for milestone ${m.milestone}`}>
                      M{m.milestone}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-tl-line p-4">
        <Link
          href="/torquelab/garage"
          onClick={onNavigate}
          className="block border border-tl-line bg-tl-bg px-3 py-2.5 transition-colors hover:border-tl-line2"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-tl-dim">Active engine</span>
            <span className="h-1.5 w-1.5 rounded-full bg-tl-cyan" aria-hidden />
          </div>
          <div className="tl-num mt-1 text-base font-semibold text-tl-fg">{engine.code}</div>
          <div className="tl-num text-xs text-tl-muted">
            {fmt(d.displacementL, 1)} L · I{engine.geometry.cylinders} · {fmt(engine.rated.powerKw)} kW · {fmt(engine.rated.torqueNm)} N·m
          </div>
        </Link>
        <p className="mt-3 text-[10.5px] leading-relaxed text-tl-dim">
          Educational simulator. All figures are simulated estimates — not for real-vehicle calibration.
        </p>
        <Link
          href="/"
          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-tl-muted hover:text-tl-cyan"
        >
          lahirukumarasinghe.com <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  );
}
