'use client';

import { useMemo, useState } from 'react';
import { compileCrank, swing, type CrankCycle, type CrankType } from '@/torquelab/engine/sensors';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { chip } from './controls';

const W = 360;
const H = 210;
const P = { l: 40, r: 12, t: 14, b: 34 };
const MAX_RPM = 6000;

/** Signal size as the ECU sees it: peak for an AC signal, pulse height for a square wave. */
export const signalSize = (cy: CrankCycle): number => {
  const { min, max } = swing(cy.ecu);
  return cy.state.type === 'hall' ? max - min : max;
};

export function CrankCurve({ cycle, advanced }: { cycle: CrankCycle; advanced: boolean }) {
  const [quantity, setQuantity] = useState<'volts' | 'hz'>('volts');
  const { type, gapMm } = cycle.state;
  const hz = quantity === 'hz' && advanced;
  // Coil voltage is proportional to speed, so one healthy point fixes the line.
  const perRpm = useMemo(
    () => signalSize(compileCrank({ type: 'inductive', rpm: 1000, gapMm, key: 'running', connected: true, fault: null })) / 1000,
    [gapMm],
  );
  const hallHeight = useMemo(() => signalSize(compileCrank({ type: 'hall', rpm: 1000, gapMm, key: 'running', connected: true, fault: null })), [gapMm]);
  const top = hz ? MAX_RPM : Math.max(10, perRpm * MAX_RPM);
  const step = hz ? 2000 : ([2, 5, 10, 20, 50].find((s) => top / s <= 5) ?? 50);
  const yMax = Math.ceil(top / step) * step;
  const x = (rpm: number) => P.l + (rpm / MAX_RPM) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (Math.min(yMax, v) / yMax) * (H - P.t - P.b);
  const dot = hz ? (cycle.decoded.pulses > 1 ? cycle.rpm : 0) : signalSize(cycle);
  const line = (t: CrankType) => (t === 'hall' ? [hallHeight, hallHeight] : [0, perRpm * MAX_RPM]);

  return (
    <div>
      {advanced && (
        <div className="mb-2 flex gap-1.5">
          <button type="button" aria-pressed={!hz} className={chip(!hz)} onClick={() => setQuantity('volts')}>{S.learn.showVolts}</button>
          <button type="button" aria-pressed={hz} className={chip(hz)} onClick={() => setQuantity('hz')}>{S.learn.showHz}</button>
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${hz ? S.learn.yHz : S.learn.yVolts}: ${fmt(dot, hz ? 0 : 1)} at ${fmt(cycle.rpm)} rpm`}>
        {Array.from({ length: yMax / step + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="stroke-tl-line" />
            <text x={P.l - 6} y={y(v) + 4} textAnchor="end" fontSize={11} className="fill-tl-muted">{fmt(v)}</text>
          </g>
        ))}
        {[0, 2000, 4000, 6000].map((v) => (
          <text key={v} x={x(v)} y={H - P.b + 15} textAnchor={v === MAX_RPM ? 'end' : 'middle'} fontSize={11} className="fill-tl-muted">{fmt(v)}</text>
        ))}
        <text x={x(3000)} y={H - 3} textAnchor="middle" fontSize={11} className="fill-tl-muted">{S.learn.x}</text>
        <text x={2} y={9} fontSize={11} className="fill-tl-muted">{hz ? S.learn.yHz : S.learn.yVolts}</text>
        {hz ? (
          <line x1={x(0)} y1={y(0)} x2={x(MAX_RPM)} y2={y(MAX_RPM)} className="stroke-tl-cyan" strokeWidth={2} />
        ) : (
          (['inductive', 'hall'] as const).map((t) => {
            const [a, b] = line(t);
            const on = t === type;
            return (
              <g key={t}>
                <line x1={x(0)} y1={y(a)} x2={x(MAX_RPM)} y2={y(b)} className={on ? 'stroke-tl-cyan' : 'stroke-tl-steel'} strokeWidth={on ? 2.2 : 1.4} strokeDasharray={on ? undefined : '5 4'} />
                <text x={t === 'hall' ? x(5950) : x(4300)} y={y(t === 'hall' ? b : perRpm * 4300) - (t === 'hall' ? 6 : 12)} textAnchor="end" fontSize={11.5} className={on ? 'fill-tl-cyan' : 'fill-tl-muted'}>
                  {t === 'hall' ? 'Hall' : 'Inductive'}
                </text>
              </g>
            );
          })
        )}
        <circle cx={x(cycle.rpm)} cy={y(dot)} r={5.5} className="fill-tl-bg stroke-tl-fg" strokeWidth={2.4} />
      </svg>
      <p className="mt-1 text-[12px] text-tl-muted">{S.learn.curveNote}</p>
    </div>
  );
}
