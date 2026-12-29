'use client';

import { Link, useT } from '@/i18n/client';
import { useSyncExternalStore } from 'react';
import { simStatusStore } from '@/torquelab/lib/simStatus';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

export function SimStatusChip({ className }: { className?: string }) {
  const t = useT();
  const s = useSyncExternalStore(simStatusStore.subscribe, simStatusStore.get, simStatusStore.getServer);
  const label = s.running ? `Running · ${fmt(s.rpm)} rpm` : s.active ? 'Sim ready' : 'Sim standby';
  return (
    <Link
      href="/torquelab/simulator"
      title={t(s.active ? 'Simulated engine status' : 'Open the Engine Simulator')}
      className={cn(
        'h-9 items-center gap-2 border px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors',
        s.running ? 'border-tl-green/40 text-tl-green' : 'border-tl-line text-tl-dim hover:text-tl-fg',
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', s.running ? 'tl-pulse bg-tl-green' : s.active ? 'bg-tl-cyan' : 'bg-tl-dim')} aria-hidden />
      <span className="tl-num">{t(label)}</span>
    </Link>
  );
}
