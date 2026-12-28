'use client';

import { memo, useMemo } from 'react';
import type { PartCycle, PartModel, PartState } from '@/torquelab/engine/sensors';
import type { PartSpec } from '@/torquelab/data/sensors/partSpec';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';

const W = 360;
const H = 210;
const P = { l: 44, r: 12, t: 18, b: 34 };
const STEPS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

/** Healthy input–output line with the live operating point. `base` may lag behind the control on slow devices. */
export const PartCurve = memo(function PartCurve({ model, spec, cycle, base }: { model: PartModel; spec: PartSpec; cycle: PartCycle; base: PartState }) {
  const { curve } = model;
  const axis = model.controls.find((c) => c.id === curve.x) ?? model.controls[0];
  const others = model.controls.filter((c) => c.id !== curve.x).map((c) => base.x[c.id]).join();
  const line = useMemo(() => {
    const n = curve.points ?? 48;
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = axis.min + ((axis.max - axis.min) * i) / n;
      return [x, curve.y(x, base)] as const;
    });
    // Only the other controls move the line itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curve, axis, others]);

  const at = cycle.state.x[curve.x];
  const now = curve.dot(cycle);
  const top = Math.max(...line.map((p) => p[1]), now, 0.1);
  const step = STEPS.find((s) => top / s <= 5) ?? 1000;
  const yMax = Math.ceil(top / step - 1e-6) * step;
  const x = (v: number) => P.l + ((v - axis.min) / (axis.max - axis.min)) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (Math.max(0, v) / yMax) * (H - P.t - P.b);
  const ticks = [0, 1, 2, 3, 4].map((i) => axis.min + ((axis.max - axis.min) * i) / 4);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${spec.curve.y}: ${fmt(now, curve.decimals)}. ${spec.curve.x}: ${fmt(at, axis.decimals)}`}>
        {Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="stroke-tl-line" />
            <text x={P.l - 6} y={y(v) + 4} textAnchor="end" fontSize={11} className="fill-tl-muted">{fmt(v, step < 0.1 ? 2 : step < 1 ? 1 : 0)}</text>
          </g>
        ))}
        {ticks.map((v, i) => (
          <text key={v} x={x(v)} y={H - P.b + 15} textAnchor={i === 4 ? 'end' : 'middle'} fontSize={11} className="fill-tl-muted">{fmt(v, axis.decimals)}</text>
        ))}
        <text x={x((axis.min + axis.max) / 2)} y={H - 3} textAnchor="middle" fontSize={11} className="fill-tl-muted">{spec.curve.x}</text>
        <text x={2} y={9} fontSize={11} className="fill-tl-muted">{spec.curve.y}</text>
        <polyline points={line.map(([a, b]) => `${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(' ')} fill="none" className="stroke-tl-cyan" strokeWidth={2.2} strokeLinejoin="round" />
        <circle cx={x(at)} cy={y(now)} r={5.5} className={cycle.state.fault ? 'fill-tl-bg stroke-tl-red' : 'fill-tl-bg stroke-tl-fg'} strokeWidth={2.4} />
      </svg>
      <p className="mt-1 text-[12px] text-tl-muted">{S.learn.dotNote}</p>
    </div>
  );
});
