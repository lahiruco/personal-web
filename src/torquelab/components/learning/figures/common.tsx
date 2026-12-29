'use client';

import { useId } from 'react';
import { useT } from '@/i18n/client';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, SimulatedTag } from '@/torquelab/components/ui';
import type { Tone } from '@/torquelab/components/ui/Readout';

export function FigureFrame({ title, number, caption, children }: { title: string; number: string; caption?: React.ReactNode; children: React.ReactNode }) {
  const tr = useT();
  return (
    <figure className="my-5">
      <Panel title={title} code={number} actions={<SimulatedTag />}>
        {children}
      </Panel>
      {caption && <figcaption className="mt-1.5 text-[11.5px] text-tl-dim">{tr(caption)}</figcaption>}
    </figure>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  decimals = 0,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const tr = useT();
  const id = useId();
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{tr(label)}</span>
        <span className="tl-num shrink-0 text-[12.5px] text-tl-fg">
          {format ? format(value) : fmt(value, decimals)}
          {unit && <span className="ml-1 text-[11px] text-tl-muted">{unit}</span>}
        </span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-[#2ee6ff]"
      />
    </label>
  );
}

const TONE: Record<Tone, string> = {
  default: 'text-tl-fg',
  cyan: 'text-tl-cyan',
  amber: 'text-tl-amber',
  red: 'text-tl-red',
  green: 'text-tl-green',
  muted: 'text-tl-muted',
};

/** Small labelled number for figure readouts. */
export function Stat({ label, value, unit, tone = 'default', hint }: { label: string; value: string; unit?: string; tone?: Tone; hint?: string }) {
  const tr = useT();
  return (
    <div className="min-w-0 border border-tl-line bg-tl-bg/40 px-2.5 py-2" title={tr(hint)}>
      <div className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{tr(label)}</div>
      <div className={cn('tl-num mt-0.5 text-[16px] font-semibold leading-tight', TONE[tone])}>
        {tr(value)}
        {unit && <span className="ml-1 text-[11px] font-normal text-tl-muted">{unit}</span>}
      </div>
    </div>
  );
}

export interface ChartSeries {
  points: [number, number][];
  color: string;
  dash?: string;
  width?: number;
  label?: string;
}

/** Minimal SVG line chart for lesson figures. */
export function LineChart({
  x,
  y,
  series,
  xTicks,
  yTicks,
  xLabel,
  yLabel,
  vlines = [],
  dots = [],
  height = 200,
  ariaLabel,
}: {
  x: [number, number];
  y: [number, number];
  series: ChartSeries[];
  xTicks: number[];
  yTicks: number[];
  xLabel: string;
  yLabel: string;
  vlines?: { x: number; label: string; color: string }[];
  dots?: { x: number; y: number; color: string }[];
  height?: number;
  ariaLabel: string;
}) {
  const tr = useT();
  const W = 600;
  const H = height;
  const P = { l: 44, r: 10, t: 14, b: 30 };
  const pw = W - P.l - P.r;
  const ph = H - P.t - P.b;
  const sx = (v: number) => P.l + ((v - x[0]) / (x[1] - x[0])) * pw;
  const sy = (v: number) => P.t + ph - ((Math.min(y[1], Math.max(y[0], v)) - y[0]) / (y[1] - y[0])) * ph;
  const inX = (v: number) => v >= x[0] && v <= x[1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={tr(ariaLabel)}>
      {yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={P.l} x2={W - P.r} y1={sy(t)} y2={sy(t)} stroke="#222831" />
          <text x={P.l - 6} y={sy(t) + 3} textAnchor="end" fontSize="10" fill="#808997">
            {fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={`x${t}`} x={sx(t)} y={H - P.b + 13} textAnchor="middle" fontSize="10" fill="#808997">
          {fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0)}
        </text>
      ))}
      <text x={P.l + pw / 2} y={H - 3} textAnchor="middle" fontSize="10" fill="#808997">
        {tr(xLabel)}
      </text>
      <text x={4} y={P.t - 3} fontSize="10" fill="#808997">
        {tr(yLabel)}
      </text>
      {vlines.filter((v) => inX(v.x)).map((v, i) => (
        <g key={v.label}>
          <line x1={sx(v.x)} x2={sx(v.x)} y1={P.t} y2={P.t + ph} stroke={v.color} strokeDasharray="3 3" opacity={0.8} />
          {/* Stagger labels so neighbouring markers stay readable. */}
          <text x={sx(v.x) + 3} y={P.t + 9 + i * 12} fontSize="10" fill={v.color}>
            {tr(v.label)}
          </text>
        </g>
      ))}
      {series.map((s, i) => (
        <path
          key={i}
          d={s.points
            .filter(([px]) => inX(px))
            .map(([px, py], j) => `${j ? 'L' : 'M'}${sx(px).toFixed(1)},${sy(py).toFixed(1)}`)
            .join('')}
          fill="none"
          stroke={s.color}
          strokeWidth={s.width ?? 1.8}
          strokeDasharray={s.dash}
        />
      ))}
      {dots.filter((d) => inX(d.x)).map((d, i) => (
        <circle key={i} cx={sx(d.x)} cy={sy(d.y)} r={4} fill={d.color} stroke="#0b0e12" strokeWidth={1.5} />
      ))}
    </svg>
  );
}

export function Legend({ items }: { items: { label: string; color: string; dash?: string }[] }) {
  const tr = useT();
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-tl-muted">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <svg width="16" height="6" aria-hidden>
            <line x1="0" y1="3" x2="16" y2="3" stroke={i.color} strokeWidth="2" strokeDasharray={i.dash} />
          </svg>
          {tr(i.label)}
        </span>
      ))}
    </div>
  );
}
