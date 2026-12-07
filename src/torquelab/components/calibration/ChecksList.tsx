'use client';

import { TriangleAlert, OctagonAlert, Info, CheckCircle2 } from 'lucide-react';
import type { MapId } from '@/torquelab/types';
import type { CalibrationCheck } from '@/torquelab/engine/calibration';
import { MAP_LABELS } from '@/torquelab/engine/analysis';
import { Panel } from '@/torquelab/components/ui';
import { cn } from '@/torquelab/lib/cn';

export function ChecksList({ checks, onJump }: { checks: CalibrationCheck[]; onJump: (mapId: MapId, cells: [number, number][]) => void }) {
  const order = { critical: 0, warning: 1, info: 2 } as const;
  const sorted = [...checks].sort((a, b) => order[a.severity] - order[b.severity]);
  return (
    <Panel title="Calibration checks" code="CHK">
      {sorted.length === 0 ? (
        <p className="flex items-center gap-2 text-[13px] text-tl-green">
          <CheckCircle2 size={15} /> No issues found in the maps.
        </p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((c) => {
            const Icon = c.severity === 'critical' ? OctagonAlert : c.severity === 'warning' ? TriangleAlert : Info;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onJump(c.mapId, c.cells)}
                  className={cn(
                    'flex w-full gap-2.5 border px-3 py-2 text-left transition-colors hover:bg-tl-raised',
                    c.severity === 'critical' && 'border-tl-red/40 text-tl-red',
                    c.severity === 'warning' && 'border-tl-amber/40 text-tl-amber',
                    c.severity === 'info' && 'border-tl-line2 text-tl-steel',
                  )}
                >
                  <Icon size={14} className="mt-0.5 shrink-0" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-tl-fg">{c.title}</span>
                    <span className="mt-0.5 block text-[12px] leading-relaxed text-tl-muted">{c.detail}</span>
                    <span className="tl-num mt-1 block text-[10.5px] uppercase tracking-[0.1em] opacity-80">
                      {MAP_LABELS[c.mapId]}
                      {c.cells.length ? ` · ${c.cells.length} cell${c.cells.length > 1 ? 's' : ''}` : ''}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-tl-dim">Checks explain risks; they never block an edit.</p>
    </Panel>
  );
}
