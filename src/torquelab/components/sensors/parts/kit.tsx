'use client';

import { useEffect, useRef } from 'react';
import type { PartCycle } from '@/torquelab/engine/sensors';
import type { CrankClock } from '@/torquelab/hooks/useCrankClock';

export interface CutawayProps {
  cycle: PartCycle;
  clock: CrankClock;
}

/** Where every cutaway ends and its wires begin */
export const BACK = 290;
/** Distance between connector pins, by number of pins */
export const SPACING = [0, 48, 48, 48, 46, 44, 40];
/** Where wire `pin` of `count` leaves the component */
export const leadN = (pin: number, count: number) => (pin - (count + 1) / 2) * SPACING[count] * 0.35;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Browsers and the server can differ in the last digits, so drawn values are rounded. */
export const px = (v: number) => Math.round(v * 100) / 100;

// One look for each material, so the same thing looks the same on every page.
export const metal = { className: 'fill-tl-hover stroke-tl-steel', strokeWidth: 1.3 } as const;
export const body = { className: 'fill-tl-raised stroke-tl-steel', strokeWidth: 1.4 } as const;
export const hollow = { className: 'fill-tl-bg stroke-tl-line2', strokeWidth: 1.2 } as const;
export const chipBox = { className: 'fill-tl-bg stroke-tl-steel', strokeWidth: 1.2 } as const;
export const wire = { fill: 'none', className: 'stroke-tl-dim', strokeWidth: 1.4 } as const;

/** Time since the last frame, as a share of one loop, corrected for the 360° wrap. */
export function useTurns(clock: CrankClock, draw: (step: number, turn: number) => void) {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    let last = clock.deg.current;
    return clock.onFrame((deg) => {
      let step = deg - last;
      if (step < -180) step += 360;
      if (step > 180) step -= 360;
      last = deg;
      latest.current(step / 360, deg / 360);
    });
  }, [clock]);
}

/** Fresh air and fuel, hot exhaust, and electric current differ in both colour and pattern. */
const STREAK = {
  flow: { color: 'stroke-tl-fg', dash: '11 13' },
  hot: { color: 'stroke-tl-amber', dash: '4 8' },
  current: { color: 'stroke-tl-cyan', dash: '2 6' },
} as const;

/**
 * Moving gas or liquid, always drawn as short streaks. `rate` is the distance
 * travelled per loop of the clock, taken from the model; negative runs back.
 */
export function Streaks({ clock, paths, rate, strength = 1, tone = 'flow', width = 1.8 }: { clock: CrankClock; paths: string[]; rate: number | ((turn: number) => number); strength?: number; tone?: keyof typeof STREAK; width?: number }) {
  const g = useRef<SVGGElement>(null);
  const at = useRef(0);
  useTurns(clock, (step, turn) => {
    at.current = (at.current + step * (typeof rate === 'number' ? rate : rate(turn))) % 24000;
    if (g.current) g.current.style.strokeDashoffset = (-at.current).toFixed(1);
  });
  return (
    <g ref={g} fill="none" className={STREAK[tone].color} strokeWidth={px(width)} strokeLinecap="round" strokeDasharray={STREAK[tone].dash} opacity={px(0.75 * clamp01(strength))}>
      {paths.map((d) => <path key={d} d={d} />)}
    </g>
  );
}

/** Pressure, always drawn as dots: the closer together, the higher it is. `id` must be unique on the page. */
export function Pressure({ d, level, id }: { d: string; level: number; id: string }) {
  if (level <= 0) return null;
  const gap = px(13 - 8.6 * Math.sqrt(clamp01(level)));
  return (
    <>
      <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
        <circle cx={gap / 2} cy={gap / 2} r={1.15} className="fill-tl-fg" />
      </pattern>
      <path d={d} fill={`url(#${id})`} opacity={0.85} />
    </>
  );
}

/** Magnetic field, always drawn as dashed green lines. */
export function Field({ paths, strength }: { paths: string[]; strength: number }) {
  return (
    <g fill="none" className="stroke-tl-green" strokeWidth={1.4} strokeDasharray="5 3" opacity={px(clamp01(strength))}>
      {paths.map((d) => <path key={d} d={d} />)}
    </g>
  );
}

/** Wires from inside the component to its connector */
export function Leads({ from, count }: { from: number; count: number }) {
  return <path {...wire} d={Array.from({ length: count }, (_, i) => `M${from},${leadN(i + 1, count)}H${BACK}`).join('')} />;
}

/** Zigzag along s, used for springs, strain gauges and heaters */
export function zigzag(s0: number, s1: number, n: number, height: number, turns: number): string {
  const step = (s1 - s0) / (turns * 2);
  let d = `M${s0},${n - height}`;
  for (let i = 1; i <= turns * 2; i++) d += `L${(s0 + i * step).toFixed(1)},${n + (i % 2 ? height : -height)}`;
  return d;
}

/** Electric motor and position sensor shared by the EGR valve and the turbo actuator */
export function MotorUnit({ clock, s, amps, position, sensorS }: { clock: CrankClock; s: number; amps: number; position: number; sensorS: number }) {
  const rotor = useRef<SVGGElement>(null);
  // The rotor turns a fixed number of times between closed and open, so its angle follows the real position.
  useEffect(() => {
    rotor.current?.style.setProperty('transform', `rotate(${position * 540}deg)`);
  }, [position, clock]);
  return (
    <>
      <g className="sl-part" data-part="p1">
        <rect x={s} y={-36} width={54} height={72} rx={3} {...body} />
        <rect x={s + 5} y={-32} width={44} height={13} className="fill-tl-hover stroke-tl-steel" />
        <rect x={s + 5} y={19} width={44} height={13} className="fill-tl-line2 stroke-tl-steel" />
        <g transform={`translate(${s + 27} 0)`}>
          <g ref={rotor} className="sl-glide">
            <circle r={15.5} className="fill-tl-bg stroke-tl-steel" />
            {[0, 60, 120].map((a) => <line key={a} x1={-11} x2={11} y1={0} y2={0} transform={`rotate(${a})`} className="stroke-tl-cyan" strokeWidth={3.4} opacity={px(0.25 + 0.75 * clamp01(amps / 2))} />)}
            <circle r={3} className="fill-tl-steel" />
          </g>
        </g>
        <Field strength={amps / 1.6} paths={[-11, 0, 11].map((k) => `M${s + 27 + k},-19V19`)} />
      </g>
      <g className="sl-part" data-part="p3">
        <rect x={sensorS} y={-28} width={30} height={56} {...chipBox} />
        <line x1={sensorS + 15} x2={sensorS + 15} y1={-22} y2={22} className="stroke-tl-steel" strokeWidth={5} />
        <g className="sl-glide" style={{ transform: `translate(0px, ${px(22 - 44 * position)}px)` }}>
          <path d={`M${sensorS + 3},0H${sensorS + 27}`} className="stroke-tl-cyan" strokeWidth={2.4} />
          <circle cx={sensorS + 15} r={3.4} className="fill-tl-cyan" />
        </g>
      </g>
    </>
  );
}
