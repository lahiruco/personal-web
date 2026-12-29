'use client';

import { useState } from 'react';
import { useT } from '@/i18n/client';
import type { ComparisonPoint, SweepPoint } from '@/torquelab/engine/simulation';
import { CONSTRAINT_INFO } from '@/torquelab/data/simulator/explanations';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity, Units } from '@/torquelab/lib/units';

export type CompareChannel = 'torque' | 'power' | 'boost' | 'egt' | 'smoke';

const CHANNELS: Record<CompareChannel, { label: string; unit: string; q?: Quantity; decimals: number; get: (p: SweepPoint) => number; limit?: (ctx: Ctx) => number | null }> = {
  torque: { label: 'Torque', unit: 'N·m', q: 'torque', decimals: 0, get: (p) => p.torqueNm, limit: (c) => c.designTorqueNm },
  power: { label: 'Power', unit: 'kW', q: 'power', decimals: 1, get: (p) => p.powerKw },
  boost: { label: 'Boost', unit: 'bar', q: 'pressure', decimals: 2, get: (p) => p.boostBar, limit: (c) => c.turboMaxBoostBar },
  egt: { label: 'EGT', unit: '°C', q: 'temperature', decimals: 0, get: (p) => p.egtC, limit: (c) => c.egtLimitC },
  smoke: { label: 'Smoke', unit: '%', decimals: 0, get: (p) => p.smokePct },
};

interface Ctx {
  designTorqueNm: number;
  turboMaxBoostBar: number;
  egtLimitC: number;
}

const H = 230;
const PAD = { top: 14, right: 14, bottom: 28, left: 50 };

/** Primary limiting factor at a point, if any costs torque. */
function limitedBy(p: SweepPoint, u: Units) {
  const r = p.restrictions.find((x) => x.torqueCutNm >= 1);
  return r ? `${CONSTRAINT_INFO[r.id].label} −${u.format('torque', r.torqueCutNm)}` : null;
}

export function ComparisonChart({ points, ctx, labels = ['Stock', 'Modified'] }: { points: ComparisonPoint[]; ctx: Ctx; labels?: [string, string] }) {
  const tr = useT();
  const [wrapRef, width] = useElementWidth<HTMLDivElement>(600);
  const [channel, setChannel] = useState<CompareChannel>('torque');
  const [hover, setHover] = useState<number | null>(null);
  const { u } = useTorqueLab();
  const base = CHANNELS[channel];
  // Everything below works in the display unit.
  const show = (v: number) => (base.q ? u.convert(base.q, v) : v);
  const ch = {
    ...base,
    unit: base.q ? u.label(base.q) : base.unit,
    decimals: base.q ? u.decimals(base.q, base.decimals) : base.decimals,
    get: (p: SweepPoint) => show(base.get(p)),
  };
  const rawLimit = base.limit?.(ctx);
  const limit = rawLimit === undefined || rawLimit === null ? null : show(rawLimit);

  const s = points.map((p) => ch.get(p.stock));
  const m = points.map((p) => ch.get(p.modified));
  const hiData = Math.max(1e-6, ...s, ...m);
  const hi = Math.max(hiData * 1.12, limit !== null && limit < hiData * 1.35 ? limit * 1.05 : 0);
  const lo = channel === 'egt' ? Math.max(0, Math.min(...s, ...m) * 0.85) : 0;
  const w = Math.max(width, 280);
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const r0 = points[0]?.rpm ?? 0;
  const r1 = points[points.length - 1]?.rpm ?? 1;
  const X = (rpm: number) => PAD.left + ((rpm - r0) / Math.max(1, r1 - r0)) * iw;
  const Y = (v: number) => PAD.top + ih - ((v - lo) / Math.max(1e-6, hi - lo)) * ih;
  const path = (vs: number[]) => vs.map((v, i) => `${i ? 'L' : 'M'}${X(points[i].rpm).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const gain = (vs1: number[], vs0: number[]) =>
    `${path(vs1)}${[...vs0].reverse().map((v, k) => `L${X(points[vs0.length - 1 - k].rpm).toFixed(1)},${Y(v).toFixed(1)}`).join('')}Z`;
  const yTicks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const hp = hover !== null ? points[hover] : null;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rpm = r0 + ((e.clientX - rect.left) / rect.width) * (r1 - r0);
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(p.rpm - rpm) < Math.abs(points[best].rpm - rpm)) best = i;
    });
    setHover(best);
  };

  return (
    <div ref={wrapRef} className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap border border-tl-line2" role="tablist" aria-label={tr('Chart channel')}>
          {(Object.keys(CHANNELS) as CompareChannel[]).map((c) => (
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
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 text-tl-steel">
            <span className="h-0 w-4 border-t border-dashed border-tl-steel" /> {tr(labels[0])}
          </span>
          <span className="flex items-center gap-1.5 text-tl-cyan">
            <span className="h-0.5 w-4 bg-tl-cyan" /> {tr(labels[1])}
          </span>
          {limit !== null && (
            <span className="flex items-center gap-1.5 text-tl-red/80">
              <span className="h-0 w-4 border-t border-dotted border-tl-red" /> {tr('Limit')}
            </span>
          )}
        </div>
      </div>

      <svg width={w} height={H} className="block touch-none" role="img" aria-label={tr(`${ch.label}: ${labels[0]} vs ${labels[1]}`)}>
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={PAD.left} x2={w - PAD.right} y1={Y(t)} y2={Y(t)} className="stroke-tl-line" strokeWidth={1} />
            <text x={PAD.left - 6} y={Y(t) + 3.5} textAnchor="end" className="tl-num fill-tl-dim text-[10px]">
              {fmt(t, ch.decimals > 1 ? 1 : 0)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % Math.max(1, Math.ceil(points.length / Math.max(4, Math.floor(iw / 60)))) === 0 ? (
            <text key={p.rpm} x={X(p.rpm)} y={H - 9} textAnchor="middle" className="tl-num fill-tl-dim text-[10px]">
              {fmt(p.rpm)}
            </text>
          ) : null,
        )}
        <text x={PAD.left} y={PAD.top - 3} className="fill-tl-dim text-[9.5px] uppercase">
          {ch.unit}
        </text>
        {limit !== null && limit <= hi && (
          <line x1={PAD.left} x2={w - PAD.right} y1={Y(limit)} y2={Y(limit)} className="stroke-tl-red/70" strokeDasharray="2 3" strokeWidth={1} />
        )}
        {points.length > 1 && <path d={gain(m, s)} className="fill-tl-cyan/[0.08]" />}
        <path d={path(s)} fill="none" className="stroke-tl-steel" strokeWidth={1.4} strokeDasharray="5 3" />
        <path d={path(m)} fill="none" className="stroke-tl-cyan" strokeWidth={2} />
        {hp && (
          <g>
            <line x1={X(hp.rpm)} x2={X(hp.rpm)} y1={PAD.top} y2={PAD.top + ih} className="stroke-tl-line2" strokeWidth={1} />
            <circle cx={X(hp.rpm)} cy={Y(ch.get(hp.stock))} r={3} className="fill-tl-steel" />
            <circle cx={X(hp.rpm)} cy={Y(ch.get(hp.modified))} r={3.5} className="fill-tl-cyan" />
          </g>
        )}
        <rect x={PAD.left} y={PAD.top} width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>

      <div className="mt-2 min-h-[44px] border-t border-tl-line pt-2 text-[11.5px]" aria-live="polite">
        {hp ? (
          <div className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr_1fr]">
            <span className="tl-num font-semibold text-tl-fg">{fmt(hp.rpm)} rpm</span>
            <span className="text-tl-steel">
              {tr(labels[0])} <span className="tl-num text-tl-fg">{fmt(ch.get(hp.stock), ch.decimals)} {ch.unit}</span>
              <span className="block text-tl-dim">{tr(limitedBy(hp.stock, u) ?? 'No limiter active')}</span>
            </span>
            <span className="text-tl-cyan">
              {tr(labels[1])} <span className="tl-num">{fmt(ch.get(hp.modified), ch.decimals)} {ch.unit}</span>
              <span className={cn('block', limitedBy(hp.modified, u) ? 'text-tl-amber' : 'text-tl-dim')}>
                {tr(limitedBy(hp.modified, u) ? `Limited by ${limitedBy(hp.modified, u)}` : 'No limiter active')}
              </span>
            </span>
          </div>
        ) : (
          <span className="text-tl-dim">{tr('Hover the chart to see values and the active limiter at each speed.')}</span>
        )}
      </div>
    </div>
  );
}
