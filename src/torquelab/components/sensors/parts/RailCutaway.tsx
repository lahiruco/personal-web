'use client';

import { memo } from 'react';
import { Leads, Pressure, body, chipBox, clamp01, hollow, metal, wire, type CutawayProps } from './kit';

export const Cutaway = memo(function Cutaway({ cycle }: CutawayProps) {
  const { pressure, bend } = cycle.phys;
  // Far larger than life: the real skin moves a fraction of a millimetre.
  const b = 11 * clamp01(bend);
  const at = (n: number) => b * (1 - (n / 26) ** 2);
  const zig = [-19, -13, -7, -1, 5, 11, 17].map((n, i) => `${i ? 'L' : 'M'}${(151 + at(n) + (i % 2 ? 9 : 0)).toFixed(1)},${n * (1 + 0.12 * bend)}`).join('');
  return (
    <>
      <g className="sl-part" data-part="p1">
        <path d="M0,-94H14V94H0ZM64,-94H84V-9H64ZM64,9H84V94H64Z" {...metal} />
        <path d="M84,-34H100V-46H124V-34H204V34H124V46H100V34H84Z" {...metal} />
        <path d="M14,-94H64V-9H116C124,-9 124,-26 132,-26H137V26H132C124,26 124,9 116,9H64V94H14Z" {...hollow} />
        <Pressure id="sl-dots-1" level={pressure / 1800} d={`M14,-94H64V-9H116C124,-9 124,-26 132,-26H136Q${136 + 2 * b},0 136,26H132C124,26 124,9 116,9H64V94H14Z`} />
        <path d="M146,-27H196V27H146Z" className="fill-tl-panel" />
        <path d={`M137,-27Q${137 + 2 * b},0 137,27H146Q${146 + 2 * b},0 146,-27Z`} className="fill-tl-steel stroke-tl-fg" strokeWidth={1} />
      </g>
      <g className="sl-part" data-part="p2">
        <path d={zig} fill="none" className="stroke-tl-cyan" strokeWidth={2} strokeLinejoin="round" />
        <path {...wire} d={`M${151 + at(19)},-19H176L190,-10H208M${151 + at(17)},17H176L190,10H208`} />
      </g>
      <g className="sl-part" data-part="p3">
        <path d="M196,-30H290V30H196Z" {...body} />
        <rect x={208} y={-23} width={46} height={46} {...chipBox} />
        <path d="M218,-13L245,0L218,13Z" className="fill-tl-raised stroke-tl-cyan" strokeWidth={1.6} />
        <Leads from={254} count={3} />
      </g>
    </>
  );
});
