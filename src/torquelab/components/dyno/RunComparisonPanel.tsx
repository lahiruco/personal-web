'use client';

import { CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { SavedDynoRun } from '@/torquelab/types';
import { compareRuns, type PowerBasis } from '@/torquelab/engine/dyno';
import { BASIS_INFO } from '@/torquelab/data/dyno/explanations';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, Tag } from '@/torquelab/components/ui';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity } from '@/torquelab/lib/units';

function Delta({ label, q, a: am, b: bm, decimals: md }: { label: string; q: Quantity; a: number; b: number; decimals: number }) {
  const t = useT();
  const { u } = useTorqueLab();
  const a = u.convert(q, am);
  const b = u.convert(q, bm);
  const unit = u.label(q);
  const decimals = u.decimals(q, md);
  const d = b - a;
  const pct = a !== 0 ? (d / a) * 100 : 0;
  return (
    <div className="min-w-0 bg-tl-panel p-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t(label)}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className={cn('tl-num text-xl font-semibold', Math.abs(pct) < 0.5 ? 'text-tl-fg' : d > 0 ? 'text-tl-green' : 'text-tl-red')}>
          {d >= 0 ? '+' : '−'}
          {fmt(Math.abs(d), decimals)}
        </span>
        <span className="text-xs text-tl-muted">{unit}</span>
        <span className="tl-num text-[11px] text-tl-dim">
          ({d >= 0 ? '+' : '−'}
          {fmt(Math.abs(pct), 1)}%)
        </span>
      </div>
      <div className="tl-num mt-0.5 text-[11px] text-tl-dim">
        {fmt(a, decimals)} → {fmt(b, decimals)}
      </div>
    </div>
  );
}

export function RunComparisonPanel({ baseline, focus, basis }: { baseline: SavedDynoRun | null; focus: SavedDynoRun | null; basis: PowerBasis }) {
  const t = useT();
  if (!baseline || !focus || baseline.id === focus.id) {
    return (
      <Panel title="Comparison" code="CMP">
        <p className="text-[12.5px] leading-relaxed text-tl-muted">
          {t(!baseline
            ? 'Mark a run as the baseline (☆ in the run history) to compare other runs against it.'
            : 'The baseline run is selected. Select another run in the history to compare it with the baseline.')}
        </p>
      </Panel>
    );
  }
  const c = compareRuns(baseline.result, focus.result, basis);
  const warnings = c.differences.filter((d) => d.severity === 'warning');
  const infos = c.differences.filter((d) => d.severity === 'info');

  return (
    <Panel
      title="Comparison"
      code="CMP"
      actions={<Tag tone={c.fair ? 'green' : 'amber'}>{t(c.fair ? 'Like for like' : 'Conditions differ')}</Tag>}
      bodyClassName="space-y-3"
    >
      <p className="text-[12px] text-tl-muted">
        <T><span className="text-tl-fg">{focus.name}</span> against baseline <span className="text-tl-fg">{baseline.name}</span> · {BASIS_INFO[basis].label} figures</T>
        {c.range && (
          <span className="tl-num">
            {' '}
            · {fmt(c.range[0])}–{fmt(c.range[1])} rpm
          </span>
        )}
      </p>
      <div className="grid gap-px border border-tl-line bg-tl-line sm:grid-cols-2">
        <Delta label="Peak power" q="power" a={c.peakPower.a} b={c.peakPower.b} decimals={1} />
        <Delta label="Peak torque" q="torque" a={c.peakTorque.a} b={c.peakTorque.b} decimals={0} />
      </div>

      {c.fair ? (
        <div className="flex gap-2 text-[12px] text-tl-green">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
          <T>Both runs used the same test conditions, so the difference comes from the calibration{focus.result.calibration.id === baseline.result.calibration.id ? ' — here both used the same calibration' : ''}.</T>
        </div>
      ) : (
        <div className="flex gap-2 text-[12px] text-tl-amber">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          {t('Not a like-for-like comparison: the difference above is not only the calibration.')}
        </div>
      )}

      {c.differences.length > 0 && (
        <ul className="space-y-1.5">
          {[...warnings, ...infos].map((d) => (
            <li key={d.id} className={cn('flex gap-2.5 border-l-2 bg-tl-bg/60 px-3 py-2', d.severity === 'warning' ? 'border-tl-amber' : 'border-tl-line2')}>
              {d.severity === 'warning' ? <TriangleAlert size={14} className="mt-0.5 shrink-0 text-tl-amber" /> : <Info size={14} className="mt-0.5 shrink-0 text-tl-steel" />}
              <div className="min-w-0 text-[12px]">
                <div className="font-semibold text-tl-fg">{t(d.label)}</div>
                <div className="tl-num break-words text-tl-steel">
                  {t(d.a)} → {t(d.b)}
                </div>
                <p className="mt-0.5 leading-relaxed text-tl-muted">{t(d.explain)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
