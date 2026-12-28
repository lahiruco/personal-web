'use client';

import { memo } from 'react';
import { Leads, Streaks, body, clamp01, metal, type CutawayProps } from './kit';

/** Places for free charge carriers inside the bead, filled one by one as it warms */
const CARRIERS = [[0, 0], [-7, 4], [6, -6], [-3, -8], [8, 5], [1, 9], [-9, -4], [4, 2], [-5, 9], [10, -1], [-1, -3], [-10, 1]];

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { temp, ohm } = cycle.phys;
  const heat = clamp01((temp + 20) / 140);
  const amp = cycle.state.key === 'off' ? 0 : 5 / (2200 + ohm);
  const free = Math.max(1, Math.round(CARRIERS.length * clamp01(1 - Math.log10(ohm / 90) / 2.3)));
  return (
    <>
      <g className="sl-part" data-part="p1">
        <path d="M0,-94H160V94H0Z" className="fill-tl-bg" />
        <path d="M0,-94H160V94H0Z" className="fill-tl-amber sl-part" fillOpacity={0.03 + 0.3 * heat} />
        <Streaks clock={clock} rate={cycle.state.key === 'running' ? 200 : 0} strength={0.6} paths={['M12,-94V94', 'M38,-94V94', 'M60,-94V-34C60,-16 50,-14 50,0C50,14 60,16 60,34V94', 'M88,-94V-52C96,-36 148,-44 148,-34V-94', 'M88,94V52C96,36 148,44 148,34V94']} />
        <path d="M160,-94H184V-30H160ZM160,30H184V94H160Z" {...metal} />
        <path d="M190,-28H82C70,-28 62,-14 62,0S70,28 82,28H190V18H88C78,18 73,10 73,0S78,-18 88,-18H190Z" {...metal} />
        <path d="M190,-42H214V42H190Z" {...metal} />
        <path d="M166,-28V-23M172,-28V-23M178,-28V-23M166,28V23M172,28V23M178,28V23" className="stroke-tl-steel" />
        <path d="M214,-30H290V30H214Z" {...body} />
      </g>
      <g className="sl-part" data-part="p2">
        <circle cx={93} r={15.5} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.8} />
        <circle cx={93} r={15.5} className="fill-tl-amber" fillOpacity={0.5 * heat} />
        {CARRIERS.slice(0, free).map(([a, b]) => <circle key={`${a}${b}`} cx={93 + a} cy={b} r={1.7} className="fill-tl-fg" />)}
      </g>
      <g className="sl-part" data-part="p3">
        <path d="M104,-11H240L262,-8.4H290M104,11H240L262,8.4H290" fill="none" className="stroke-tl-dim" strokeWidth={2.6} />
        {/* Current through the sensor: faster streaks mean more of it */}
        <Streaks tone="current" clock={clock} width={2.2} rate={amp * 1e5} strength={amp * 900} paths={['M290,-8.4H262L240,-11H104', 'M104,11H240L262,8.4H290']} />
        <Leads from={280} count={2} />
      </g>
    </>
  );
});
