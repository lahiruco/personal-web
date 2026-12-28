'use client';

import { memo, useRef } from 'react';
import { Leads, MotorUnit, Streaks, body, clamp01, metal, px, useTurns, type CutawayProps } from './kit';

const C = 88;
const VANES = Array.from({ length: 10 }, (_, i) => i * 36);
const BLADES = Array.from({ length: 9 }, (_, i) => i * 40);
const pt = (r: number, a: number) => `${(C + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
/** Gas path from the housing between two vanes to the wheel */
const inlet = (a: number) => `M${pt(76, a - 34)}Q${pt(64, a - 4)} ${pt(33, a + 16)}`;

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { position, flow, boost } = cycle.phys;
  const wheel = useRef<SVGGElement>(null);
  const turned = useRef(0);
  useTurns(clock, (step) => {
    turned.current = (turned.current + step * boost * 9) % 360;
    wheel.current?.setAttribute('transform', `translate(${C} 0) rotate(${turned.current.toFixed(1)})`);
  });
  // The same share of gas through a narrower gap moves faster.
  const speed = flow * (0.35 + 1.9 * position);
  // 12 V across the 3 Ω motor, shared out by the duty cycle
  const amps = ((cycle.readouts.find((r) => r.id === 'duty')?.value ?? 0) / 100) * 4;
  const stuck = cycle.state.fault === 'part';
  return (
    <>
      <g className="sl-part" data-part="p2">
        <path d="M0,-94H88C140,-94 178,-52 178,0S140,84 88,84S6,48 4,0L0,-34Z" {...metal} />
        <path d="M0,-84H88C134,-84 168,-46 168,0S134,74 88,74S16,42 14,0C14,-20 8,-34 0,-44Z" className="fill-tl-bg stroke-tl-line2" />
        <Streaks tone="hot" clock={clock} rate={flow * 900} strength={0.3 + flow} paths={['M0,-74H88C130,-74 158,-40 158,0S130,66 88,66S24,38 24,4', 'M0,-60H60']} />
        <Streaks tone="hot" clock={clock} rate={speed * 700} strength={0.3 + speed} width={1.4 + 1.2 * clamp01(speed)} paths={VANES.map(inlet)} />
        <g ref={wheel}>
          <circle r={33} className="fill-tl-raised stroke-tl-line2" />
          {BLADES.map((a) => <path key={a} transform={`rotate(${a})`} d="M7,0C16,-1 24,-6 31,-14" fill="none" className="stroke-tl-steel" strokeWidth={3.4} strokeLinecap="round" />)}
          <circle r={8} className="fill-tl-steel stroke-tl-bg" />
        </g>
        <circle cx={C} r={50} fill="none" className={stuck ? 'stroke-tl-red' : 'stroke-tl-line2'} strokeWidth={stuck ? 1.6 : 1} strokeDasharray="3 4" />
        {VANES.map((a) => (
          <g key={a} transform={`translate(${C} 0) rotate(${a}) translate(50 0)`}>
            {/* 25° from radial when open, almost closing the ring at 78° */}
            <path className="sl-glide fill-tl-fg stroke-tl-bg" strokeWidth={0.8} style={{ transform: `rotate(${px(25 + 53 * position)}deg)` }} d="M-13,0C-7,-4.4 6,-3.6 14,0C6,1.6 -7,2.4 -13,0Z" />
          </g>
        ))}
        {stuck && <path d="M138,-32L146,-26L141,-19L148,-12L138,-8L133,-16L137,-22L132,-28Z" className="fill-tl-dim stroke-tl-red" strokeWidth={1.4} />}
      </g>
      <path d="M184,-46H290V46H184Z" {...body} />
      <g className="sl-part" data-part="p1">
        <g className="sl-glide" style={{ transform: `translate(${px(-7 * position)}px, 0px)` }}>
          <path d="M148,34H206" className="stroke-tl-fg" strokeWidth={4} strokeLinecap="round" />
          <circle cx={148} cy={34} r={4.5} className="fill-tl-bg stroke-tl-fg" strokeWidth={1.8} />
        </g>
      </g>
      <MotorUnit clock={clock} s={190} amps={amps} position={position} sensorS={250} />
      <Leads from={280} count={5} />
    </>
  );
});
