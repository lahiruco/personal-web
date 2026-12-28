'use client';

import { memo } from 'react';
import { Leads, Pressure, body, chipBox, clamp01, hollow, metal, wire, type CutawayProps } from './kit';

export const Cutaway = memo(function Cutaway({ cycle }: CutawayProps) {
  const { pressure, felt, bend } = cycle.phys;
  const b = 15 * clamp01(bend);
  const blocked = cycle.state.fault === 'part';
  // Shift of the skin at height n, from the same curve that draws it
  const at = (n: number) => b * (1 - (n / 58) ** 2);
  const skin = (s: number) => `${s},-58Q${s + 2 * b},0 ${s},58`;
  return (
    <>
      <g className="sl-part" data-part="p1">
        <path d="M0,-18H64V-68H290V68H64V18H0Z" {...body} />
        <path d="M0,-10H72V-58H128Q128,-58 128,-58V58H72V10H0Z" {...hollow} />
        <Pressure id="sl-dots-1" level={pressure / 300} d={blocked ? 'M0,-10H36V10H0Z' : `M0,-10H72V-58L${skin(126)}H72V10H0Z`} />
        {blocked && <Pressure id="sl-dots-2" level={felt / 300} d={`M50,-10H72V-58L${skin(126)}H72V10H50Z`} />}
        {blocked && <path d="M36,-10L41,-6L37,-1L42,4L36,10H50L46,5L51,0L46,-5L50,-10Z" className="fill-tl-line2 stroke-tl-red" strokeWidth={1.6} />}
        <path d={`M${skin(128)}H176V-58Z`} className="fill-tl-panel stroke-tl-line2" />
        <path d={`M${skin(128)}`} fill="none" className="sl-part stroke-tl-steel" strokeWidth={4.5} data-part="p1" />
      </g>
      <g className="sl-part" data-part="p2">
        {[-38, -13, 13, 38].map((n) => {
          const middle = Math.abs(n) < 20;
          // The skin is stretched in the middle and squeezed near its edge.
          const size = middle ? 13 + 5 * bend : 13 - 4 * bend;
          return <rect key={n} x={130 + at(n)} y={n - size / 2} width={7} height={size} className={middle ? 'fill-tl-cyan stroke-tl-cyan' : 'fill-tl-bg stroke-tl-cyan'} strokeWidth={1.4} />;
        })}
        <path {...wire} d={`M${137 + at(38)},-38C160,-38 160,-12 176,-12H200M${137 + at(13)},-13C156,-13 160,-4 176,-4H200M${137 + at(13)},13C156,13 160,4 176,4H200M${137 + at(38)},38C160,38 160,12 176,12H200`} />
      </g>
      <path d="M176,-58H186V-16H176ZM176,16H186V58H176Z" {...metal} />
      <g className="sl-part" data-part="p3">
        <rect x={200} y={-26} width={52} height={52} {...chipBox} />
        <path d="M212,-15L242,0L212,15Z" className="fill-tl-raised stroke-tl-cyan" strokeWidth={1.6} />
        <Leads from={252} count={3} />
      </g>
    </>
  );
});
