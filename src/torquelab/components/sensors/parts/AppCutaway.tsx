'use client';

import { memo } from 'react';
import { Leads, body, metal, wire, type CutawayProps } from './kit';

const C = 128;
const R1 = 77;
const R2 = 59;
/** Angle on the track for a pedal position: 0.15 to 0.79 of the way from ground to supply */
const angle = (pedal: number) => 42 - 84 * (0.15 + 0.64 * pedal);
const pt = (r: number, a: number) => `${(C + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
const arc = (r: number, a: number, b: number) => `M${pt(r, a)}A${r},${r} 0 0 0 ${pt(r, b)}`;

export const Cutaway = memo(function Cutaway({ cycle }: CutawayProps) {
  const p = cycle.phys.pedal / 100;
  const worn = cycle.phys.worn > 0;
  const lost = worn && p >= 0.35 && p <= 0.45;
  const powered = cycle.state.key !== 'off';
  const track1 = worn ? [arc(R1, 42, angle(0.35)), arc(R1, angle(0.45), -42)] : [arc(R1, 42, -42)];
  return (
    <>
      <path d="M112,-78H242V78H112Z" {...body} />
      <g className="sl-part" data-part="p1">
        <path d="M18,58L98,72H112" fill="none" className="stroke-tl-line2" strokeWidth={5} />
        <g className="sl-glide" style={{ transform: `translate(${C}px, 0px) rotate(${-2 - 26 * p}deg)` }}>
          <path d="M8,-6H-84V6H8Z" {...metal} />
          <path d="M-104,-10C-104,-14 -72,-16 -66,-11V-6H-104Z" {...metal} />
          <path d="M-98,-13V-7M-91,-14V-7M-84,-14.5V-7M-77,-14V-7" className="stroke-tl-steel" />
        </g>
      </g>
      <g className="sl-part" data-part="p2">
        <path d={track1.join('')} fill="none" className="stroke-tl-line2" strokeWidth={9} />
        {worn && <path d={arc(R1, angle(0.35), angle(0.45))} fill="none" className="stroke-tl-red" strokeWidth={2} strokeDasharray="2 3" />}
        <path d={`M${pt(R1, 42)}L212,60H242M${pt(R1, -42)}L212,-60H242`} {...wire} />
      </g>
      <g className="sl-part" data-part="p3">
        <path d={arc(R2, 42, -42)} fill="none" className="stroke-tl-line2" strokeWidth={9} />
        <path d={`M${pt(R2, 42)}L196,66H242M${pt(R2, -42)}L196,-66H242`} {...wire} />
      </g>
      <g className="sl-glide" style={{ transform: `translate(${C}px, 0px) rotate(${angle(p)}deg)` }}>
        <path d="M0,-6L82,-2.5V2.5L0,6Z" className="fill-tl-steel stroke-tl-bg" />
        <circle className="sl-part fill-tl-cyan" data-part="p3" cx={R2} r={4.6} fillOpacity={powered ? 1 : 0.3} />
        <circle className={`sl-part ${lost ? 'fill-tl-bg stroke-tl-red' : 'fill-tl-cyan stroke-tl-cyan'}`} data-part="p2" cx={R1} r={4.6} strokeWidth={1.6} fillOpacity={powered ? 1 : 0.3} />
      </g>
      <circle cx={C} r={11} {...metal} />
      <circle cx={C} r={3.5} className="fill-tl-bg" />
      <Leads from={242} count={6} />
      <path d="M242,-44H290M242,44H290" className="stroke-tl-steel" strokeWidth={1.4} />
    </>
  );
});
