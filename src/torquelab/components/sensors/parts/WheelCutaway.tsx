'use client';

import { memo, useRef } from 'react';
import { WHEEL_SPEED, sample } from '@/torquelab/engine/sensors';
import { Leads, Streaks, body, chipBox, hollow, metal, px, useTurns, type CutawayProps } from './kit';

const C = -10;
const PITCH = 360 / WHEEL_SPEED.poles;
const seg = (from: number, to: number) => {
  const p = (r: number, a: number) => `${(r * Math.cos((a * Math.PI) / 180)).toFixed(2)},${(r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
  return `M${p(112, from)}L${p(129, from)}A129,129 0 0 1 ${p(129, to)}L${p(112, to)}A112,112 0 0 0 ${p(112, from)}Z`;
};
const ALL = Array.from({ length: WHEEL_SPEED.poles }, (_, k) => k);

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const ring = useRef<SVGGElement>(null);
  const north = useRef<SVGGElement>(null);
  const contact = useRef<SVGLineElement>(null);
  const dirty = cycle.phys.dirty > 0;
  const powered = cycle.state.key !== 'off';
  const { onPole } = cycle.motion;
  const amps = (turn: number) => (sample(onPole, turn) ? 14 : 7);
  useTurns(clock, (_, turn) => {
    const on = !!sample(onPole, turn);
    ring.current?.setAttribute('transform', `translate(${C} 0) rotate(${(-turn * 360).toFixed(2)})`);
    north.current?.setAttribute('transform', on ? 'scale(1 1)' : 'scale(1 -1)');
    contact.current?.setAttribute('transform', on && powered ? 'rotate(0)' : 'rotate(-26)');
  });
  const bad = (k: number) => dirty && k >= WHEEL_SPEED.poles - WHEEL_SPEED.dirtyPoles;
  return (
    <>
      <g className="sl-part" data-part="p1">
        <g ref={ring}>
          <circle r={129} {...metal} />
          {/* North poles are solid and south poles hollow, so colour isn’t needed to tell them apart. */}
          <path d={ALL.filter((k) => !bad(k)).map((k) => seg(k * PITCH, (k + 0.5) * PITCH)).join('')} className="fill-tl-green stroke-tl-bg" strokeWidth={0.8} />
          <path d={ALL.filter((k) => !bad(k)).map((k) => seg((k + 0.5) * PITCH, (k + 1) * PITCH)).join('')} className="fill-tl-bg stroke-tl-green" strokeWidth={0.9} />
          {dirty && <path d={seg(-WHEEL_SPEED.dirtyPoles * PITCH, 0)} className="fill-tl-dim stroke-tl-red" strokeWidth={1.8} />}
          <circle r={108} className="fill-tl-panel stroke-tl-line2" />
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={px(78 * Math.cos((a * Math.PI) / 180))} cy={px(78 * Math.sin((a * Math.PI) / 180))} r={10} {...hollow} />)}
          <circle r={46} {...metal} />
        </g>
        <g ref={north}>
          <g fill="none" className="stroke-tl-green" strokeWidth={1.4} strokeDasharray="5 3">
            <path d="M120,-9C132,-12 140,-10 143,-4M120,-4C130,-6 138,-5 143,0M120,1C130,1 138,1 143,4" />
          </g>
          <path d="M139,-6L144,-1L137,0Z" className="fill-tl-green" />
        </g>
      </g>
      <path d="M128,-26H172V-40H186V-26H290V26H186V40H172V26H128Z" {...body} fillOpacity={0.75} />
      <g className="sl-part" data-part="p2">
        <rect x={138} y={-15} width={15} height={30} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.7} />
        <path d="M153,-8H192M153,8H192" className="stroke-tl-dim" strokeWidth={1.2} />
      </g>
      <g className="sl-part" data-part="p3">
        <rect x={192} y={-21} width={56} height={42} {...chipBox} />
        <circle cx={204} r={2.6} className="fill-tl-cyan" />
        <circle cx={236} r={2.6} className="fill-tl-cyan" />
        <g transform="translate(204 0)"><line ref={contact} x2={32} className="stroke-tl-cyan" strokeWidth={2.3} /></g>
        <Leads from={248} count={2} />
        <Streaks tone="current" clock={clock} width={2.4} rate={(t) => (powered ? amps(t) * 130 : 0)} strength={powered ? 1 : 0} paths={['M290,-8.4H248', 'M248,8.4H290']} />
      </g>
    </>
  );
});
