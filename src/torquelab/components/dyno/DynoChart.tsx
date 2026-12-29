'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { ConstraintId } from '@/torquelab/engine/simulation';
import type { DynoPoint, DynoRunResult, PowerBasis } from '@/torquelab/engine/dyno';
import { CONSTRAINT_INFO } from '@/torquelab/data/simulator/explanations';
import { BASIS_INFO } from '@/torquelab/data/dyno/explanations';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity } from '@/torquelab/lib/units';

export type DynoChannel = 'power' | 'torque' | 'boost' | 'egt' | 'smoke' | 'lambda';

export interface ChartRun {
  key: string;
  label: string;
  color: string;
  result: DynoRunResult;
  /** Points revealed so far (live playback); all when undefined */
  visible?: number;
}

interface Limits {
  designTorqueNm: number;
  turboMaxBoostBar: number;
  egtLimitC: number;
}

const CHANNELS: Record<DynoChannel, { label: string; unit: string; q?: Quantity; decimals: number; basis: boolean; get?: (p: DynoPoint) => number; limit?: (l: Limits) => number }> = {
  power: { label: 'Power', unit: 'kW', q: 'power', decimals: 1, basis: true },
  torque: { label: 'Torque', unit: 'N·m', q: 'torque', decimals: 0, basis: true, limit: (l) => l.designTorqueNm },
  boost: { label: 'Boost', unit: 'bar', q: 'pressure', decimals: 2, basis: false, get: (p) => p.boostBar, limit: (l) => l.turboMaxBoostBar },
  egt: { label: 'EGT', unit: '°C', q: 'temperature', decimals: 0, basis: false, get: (p) => p.egtC, limit: (l) => l.egtLimitC },
  smoke: { label: 'Smoke', unit: '%', decimals: 0, basis: false, get: (p) => p.smokePct },
  lambda: { label: 'Lambda', unit: 'λ', decimals: 2, basis: false, get: (p) => (Number.isFinite(p.lambda) ? Math.min(p.lambda, 4) : 4) },
};

const BASIS_DASH: Record<PowerBasis, string | undefined> = { rawEngine: undefined, correctedEngine: '6 3', wheel: '2 3' };

/** Colour per limiter in the strip under the chart. */
export const LIMITER_COLOR: Record<ConstraintId, string> = {
  smoke: '#ffb020',
  torque: '#2ee6ff',
  turboLag: '#9aa5b6',
  turboCapacity: '#7d8796',
  injector: '#b78cff',
  egtProtection: '#ff4d4f',
  revLimiter: '#ff7a45',
  railCapacity: '#c9a227',
  timing: '#3ddc97',
  limpMode: '#ff3d8b',
};

const H = 300;
const STRIP = 14;
const PAD = { top: 16, right: 14, bottom: 26, left: 48 };

export function DynoChart({
  runs,
  focusKey,
  basis,
  onBasis,
  allFigures,
  onAllFigures,
  limits,
  liveRpm,
}: {
  runs: ChartRun[];
  focusKey: string | null;
  basis: PowerBasis;
  onBasis: (b: PowerBasis) => void;
  /** Draw raw, corrected and wheel for the focus run */
  allFigures: boolean;
  onAllFigures: (v: boolean) => void;
  limits: Limits;
  /** Current engine speed while a run is playing */
  liveRpm: number | null;
}) {
  const tr = useT();
  const [wrapRef, width] = useElementWidth<HTMLDivElement>(700);
  const [channel, setChannel] = useState<DynoChannel>('power');
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);
  const { u } = useTorqueLab();
  const base = CHANNELS[channel];
  // Everything below works in the display unit.
  const show = (v: number) => (base.q ? u.convert(base.q, v) : v);
  const ch = {
    ...base,
    unit: base.q ? u.label(base.q) : base.unit,
    decimals: base.q ? u.decimals(base.q, base.decimals) : base.decimals,
    get: base.get && ((p: DynoPoint) => show(base.get!(p))),
    limit: base.limit && ((l: Limits) => show(base.limit!(l))),
  };
  const focus = runs.find((r) => r.key === focusKey) ?? runs[runs.length - 1] ?? null;

  // Lines to draw: per run on the chosen basis, or all three figures for the focus run.
  type Line = { id: string; run: ChartRun; dash?: string; width: number; get: (p: DynoPoint) => number; label: string };
  const valueOf = (b: PowerBasis) => (p: DynoPoint) => show(channel === 'power' ? p[b].powerKw : p[b].torqueNm);
  const lines: Line[] = [];
  for (const run of runs) {
    if (ch.basis && allFigures && run === focus) {
      for (const b of ['rawEngine', 'correctedEngine', 'wheel'] as PowerBasis[]) {
        lines.push({ id: `${run.key}-${b}`, run, dash: BASIS_DASH[b], width: run === focus ? 2 : 1.4, get: valueOf(b), label: `${run.label} · ${BASIS_INFO[b].label}` });
      }
    } else if (!(ch.basis && allFigures && run !== focus)) {
      lines.push({ id: run.key, run, width: run === focus ? 2.2 : 1.4, get: ch.basis ? valueOf(basis) : ch.get!, label: run.label });
    }
  }

  // Axes from the full results so they don't jump during playback.
  const cfgRuns = runs.map((r) => r.result);
  const r0 = Math.min(...cfgRuns.map((r) => r.config.startRpm), Infinity);
  const r1 = Math.max(...cfgRuns.map((r) => r.config.endRpm), -Infinity);
  const allVals = lines.flatMap((l) => l.run.result.points.map(l.get)).filter(Number.isFinite);
  const limit = ch.limit?.(limits) ?? null;
  const dataHi = Math.max(1e-6, ...allVals);
  const hi = Math.max(dataHi * 1.1, limit !== null && limit < dataHi * 1.3 ? limit * 1.05 : 0);
  const lo = channel === 'egt' ? Math.max(0, Math.min(...allVals) * 0.8) : channel === 'lambda' ? Math.max(0, Math.min(...allVals) * 0.85) : 0;
  const w = Math.max(width, 280);
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom - STRIP - 6;
  const X = (rpm: number) => PAD.left + ((rpm - r0) / Math.max(1, r1 - r0)) * iw;
  const Y = (v: number) => PAD.top + ih - ((v - lo) / Math.max(1e-6, hi - lo)) * ih;
  const shown = (run: ChartRun) => run.result.points.slice(0, run.visible ?? run.result.points.length);
  const path = (l: Line) =>
    shown(l.run)
      .map((p, i) => `${i ? 'L' : 'M'}${X(p.rpm).toFixed(1)},${Y(l.get(p)).toFixed(1)}`)
      .join('');
  const yTicks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const xStep = iw / Math.max(1, (r1 - r0) / 500) < 45 ? 1000 : 500;
  const xTicks: number[] = [];
  // Leave room at the right edge for the axis unit.
  for (let r = Math.ceil(r0 / xStep) * xStep; r <= r1; r += xStep) if (X(r) < w - PAD.right - 34) xTicks.push(r);

  const nearest = (run: ChartRun, rpm: number) => {
    const pts = shown(run);
    if (!pts.length) return null;
    const p = pts.reduce((a, b) => (Math.abs(b.rpm - rpm) < Math.abs(a.rpm - rpm) ? b : a));
    const tol = Math.max(run.result.config.binRpm, run.result.config.testType === 'step' ? run.result.config.stepRpm : 0);
    return Math.abs(p.rpm - rpm) <= tol ? p : null;
  };
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverRpm(r0 + ((e.clientX - rect.left) / rect.width) * (r1 - r0));
  };
  const focusPoints = focus ? shown(focus) : [];
  const stripY = PAD.top + ih + 6;
  const fp = focus && hoverRpm !== null ? nearest(focus, hoverRpm) : null;

  return (
    <div ref={wrapRef} className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap border border-tl-line2" role="tablist" aria-label={tr('Chart channel')}>
          {(Object.keys(CHANNELS) as DynoChannel[]).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={channel === c}
              onClick={() => setChannel(c)}
              className={cn('px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]', channel === c ? 'bg-tl-cyan/15 text-tl-cyan' : 'text-tl-dim hover:text-tl-fg')}
            >
              {tr(CHANNELS[c].label)}
            </button>
          ))}
        </div>
        {ch.basis && (
          <div className="flex flex-wrap items-center gap-2">
            <div className={cn('flex border border-tl-line2', allFigures && 'opacity-40')} role="radiogroup" aria-label={tr('Power figure')}>
              {(['rawEngine', 'correctedEngine', 'wheel'] as PowerBasis[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  role="radio"
                  aria-checked={basis === b}
                  disabled={allFigures}
                  title={tr(BASIS_INFO[b].short)}
                  onClick={() => onBasis(b)}
                  className={cn('px-2 py-1 text-[11px] font-semibold', basis === b ? 'bg-tl-raised text-tl-fg' : 'text-tl-dim hover:text-tl-fg')}
                >
                  {tr(BASIS_INFO[b].label)}
                </button>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-tl-muted">
              <input type="checkbox" checked={allFigures} onChange={(e) => onAllFigures(e.target.checked)} className="accent-[#2ee6ff]" />
              {tr('All three')}
            </label>
          </div>
        )}
      </div>

      <svg width={w} height={H} className="block touch-none" role="img" aria-label={tr(`${ch.label} against engine speed`)}>
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={PAD.left} x2={w - PAD.right} y1={Y(t)} y2={Y(t)} className="stroke-tl-line" strokeWidth={1} />
            <text x={PAD.left - 6} y={Y(t) + 3.5} textAnchor="end" className="tl-num fill-tl-dim text-[10px]">
              {fmt(t, ch.decimals > 1 ? 1 : 0)}
            </text>
          </g>
        ))}
        {xTicks.map((r) => (
          <text key={r} x={X(r)} y={H - 8} textAnchor="middle" className="tl-num fill-tl-dim text-[10px]">
            {fmt(r)}
          </text>
        ))}
        <text x={PAD.left} y={PAD.top - 4} className="fill-tl-dim text-[9.5px] uppercase">
          {ch.unit}
        </text>
        <text x={w - PAD.right} y={H - 8} textAnchor="end" className="fill-tl-dim text-[9.5px]">
          rpm
        </text>
        {limit !== null && limit <= hi && (
          <g>
            <line x1={PAD.left} x2={w - PAD.right} y1={Y(limit)} y2={Y(limit)} className="stroke-tl-red/70" strokeDasharray="2 3" strokeWidth={1} />
            <text x={w - PAD.right} y={Y(limit) - 4} textAnchor="end" className="fill-tl-red/80 text-[9.5px]">
              {tr('limit')}
            </text>
          </g>
        )}
        {lines.map((l) => (
          <path key={l.id} d={path(l)} fill="none" stroke={l.run.color} strokeWidth={l.width} strokeDasharray={l.dash} strokeLinejoin="round" opacity={l.run === focus ? 1 : 0.8} />
        ))}

        {/* Limiter strip for the focus run */}
        <rect x={PAD.left} y={stripY} width={iw} height={STRIP} className="fill-tl-bg" />
        {focusPoints.map((p, i) => {
          if (!p.limiter) return null;
          const prev = focusPoints[i - 1];
          const next = focusPoints[i + 1];
          const a = prev ? (prev.rpm + p.rpm) / 2 : p.rpm;
          const b = next ? (next.rpm + p.rpm) / 2 : p.rpm + (focus!.result.config.testType === 'step' ? focus!.result.config.stepRpm / 2 : focus!.result.config.binRpm / 2);
          return <rect key={i} x={X(a)} y={stripY} width={Math.max(1, X(b) - X(a))} height={STRIP} fill={LIMITER_COLOR[p.limiter]} opacity={0.75} />;
        })}

        {liveRpm !== null && liveRpm >= r0 && (
          <line x1={X(Math.min(liveRpm, r1))} x2={X(Math.min(liveRpm, r1))} y1={PAD.top} y2={stripY + STRIP} className="stroke-tl-cyan/60" strokeWidth={1} />
        )}
        {hoverRpm !== null && (
          <g>
            <line x1={X(hoverRpm)} x2={X(hoverRpm)} y1={PAD.top} y2={stripY + STRIP} className="stroke-tl-line2" strokeWidth={1} />
            {lines.map((l) => {
              const p = nearest(l.run, hoverRpm);
              return p ? <circle key={l.id} cx={X(p.rpm)} cy={Y(l.get(p))} r={3} fill={l.run.color} /> : null;
            })}
          </g>
        )}
        <rect x={PAD.left} y={PAD.top} width={iw} height={ih + STRIP + 6} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHoverRpm(null)} />
      </svg>

      {/* Legend */}
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-tl-muted">
        {lines.map((l) => (
          <span key={l.id} className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden>
              <line x1="0" x2="18" y1="3" y2="3" stroke={l.run.color} strokeWidth="2" strokeDasharray={l.dash} />
            </svg>
            {tr(l.label)}
          </span>
        ))}
        {focus && focusPoints.some((p) => p.limiter) && (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-tl-dim">
            <T>Strip ({focus.label}):</T>
            {[...new Set(focusPoints.map((p) => p.limiter).filter(Boolean) as ConstraintId[])].map((id) => (
              <span key={id} className="flex items-center gap-1">
                <span className="h-2 w-3" style={{ background: LIMITER_COLOR[id], opacity: 0.75 }} />
                {tr(CONSTRAINT_INFO[id].label)}
              </span>
            ))}
          </span>
        )}
      </div>

      <div className="mt-2 min-h-[48px] border-t border-tl-line pt-2 text-[11.5px]" aria-live="polite">
        {hoverRpm !== null ? (
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <span className="tl-num font-semibold text-tl-fg">{fmt(fp?.rpm ?? hoverRpm)} rpm</span>
            {lines.map((l) => {
              const p = nearest(l.run, hoverRpm);
              return (
                <span key={l.id} style={{ color: l.run.color }}>
                  {tr(l.label)}: <span className="tl-num">{tr(p ? `${fmt(l.get(p), ch.decimals)} ${ch.unit}` : '—')}</span>
                </span>
              );
            })}
            {fp && (
              <span className={fp.limiter ? 'text-tl-amber' : 'text-tl-dim'}>
                {tr(fp.limiter ? `Limited by ${CONSTRAINT_INFO[fp.limiter].label}` : 'No limiter active')}
              </span>
            )}
          </div>
        ) : (
          <span className="text-tl-dim">{tr('Hover the chart for values at each speed. The strip shows which constraint shaped the focused run’s curve.')}</span>
        )}
      </div>
    </div>
  );
}
