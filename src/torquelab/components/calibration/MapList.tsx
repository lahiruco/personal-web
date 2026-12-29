'use client';

import { T, useT } from '@/i18n/client';
import type { MapId } from '@/torquelab/types';
import type { MapDiff } from '@/torquelab/engine/calibration';
import type { CalibrationCheck } from '@/torquelab/engine/calibration';
import { MAP_IDS } from '@/torquelab/engine/calibration';
import { MAP_INFO } from '@/torquelab/data/calibration/maps';
import { MAP_LABELS } from '@/torquelab/engine/analysis';
import { cn } from '@/torquelab/lib/cn';

export function MapList({
  current,
  onSelect,
  diffs,
  checks,
}: {
  current: MapId;
  onSelect: (id: MapId) => void;
  diffs: Record<MapId, MapDiff>;
  checks: CalibrationCheck[];
}) {
  const t = useT();
  return (
    <nav aria-label={t('Calibration maps')} className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {MAP_IDS.map((id) => {
        const info = MAP_INFO[id];
        const d = diffs[id];
        const issues = checks.filter((c) => c.mapId === id && c.severity !== 'info');
        const active = id === current;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'relative flex min-w-[170px] shrink-0 flex-col items-start border px-3 py-2.5 text-left transition-colors lg:min-w-0',
              active ? 'border-tl-cyan/50 bg-tl-cyan/[0.06]' : 'border-tl-line bg-tl-panel hover:border-tl-line2 hover:bg-tl-raised',
            )}
          >
            {active && <span className="absolute inset-y-0 left-0 w-[2px] bg-tl-cyan" aria-hidden />}
            <span className="flex w-full items-center gap-2">
              <span className="tl-num w-9 text-[11px] font-semibold tracking-[0.1em] text-tl-cyan">{info.code}</span>
              <span className={cn('flex-1 truncate text-[13px] font-medium', active ? 'text-tl-fg' : 'text-tl-steel')}>{t(MAP_LABELS[id])}</span>
            </span>
            <span className="mt-1 flex w-full items-center gap-2 pl-11 text-[10.5px]">
              {d.changed > 0 ? (
                <span className="tl-num text-tl-cyan"><T>{d.changed} edited</T></span>
              ) : (
                <span className="text-tl-dim">{t('Stock')}</span>
              )}
              {issues.length > 0 && (
                <span className={cn('tl-num', issues.some((c) => c.severity === 'critical') ? 'text-tl-red' : 'text-tl-amber')}>
                  <T>{issues.length} warning{issues.length > 1 ? 's' : ''}</T>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
