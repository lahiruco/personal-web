'use client';

import { memo, useRef } from 'react';
import { Leads, Pressure, Streaks, body, clamp01, metal, px, useTurns, zigzag, type CutawayProps } from './kit';

const IONS = [82, 98, 114, 130].flatMap((s, i) => [-1, 1].map((side) => ({ s: s + (side > 0 ? 5 : 0), side, phase: (i * 0.27 + (side > 0 ? 0.5 : 0)) % 1 })));

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { temp, oxygen, ions, leak } = cycle.phys;
  const running = cycle.state.key === 'running';
  const glow = clamp01((temp - 20) / 700);
  const dots = useRef<SVGGElement>(null);
  const travelled = useRef(0);
  useTurns(clock, (step) => {
    // Ions cross the hot wall faster the more the cell voltage pushes them.
    travelled.current = (travelled.current + step * 9 * ions) % 1;
    dots.current?.childNodes.forEach((el, i) => {
      const { side, phase } = IONS[i];
      (el as SVGCircleElement).setAttribute('cy', (side * (17 + 15 * ((travelled.current + phase) % 1))).toFixed(1));
    });
  });
  return (
    <>
      <g className="sl-part" data-part="p1">
        <path d="M0,-94H140V94H0Z" className="fill-tl-bg" />
        {/* Oxygen left in the exhaust */}
        <Pressure id="sl-dots-1" level={running ? clamp01((oxygen + 2.6) / 2.6) * 0.5 : 0} d="M0,-94H140V94H0Z" />
        <Streaks tone="hot" clock={clock} rate={running ? 260 : 0} strength={running ? 1 : 0.35} paths={['M10,-94V94', 'M30,-94V94', 'M46,-94V-40C46,-20 40,-14 40,0C40,14 46,20 46,40V94', 'M78,-94V-52M100,-94V-52M122,-94V-52M78,52V94M100,52V94M122,52V94']} />
        <path d={leak ? 'M140,-94H154V-80L148,-77L153,-74L140,-79ZM140,-66L153,-70L149,-67L154,-63V-32H140ZM140,32H154V94H140Z' : 'M140,-94H154V-32H140ZM140,32H154V94H140Z'} {...metal} />
        {leak > 0 && <Streaks clock={clock} rate={running ? 300 : 0} paths={['M230,-73H150C110,-73 70,-70 62,-40', 'M230,-69H150C120,-69 100,-62 92,-46']} />}
        <path d="M50,-42H140M50,42H140M50,-42V42" fill="none" className="stroke-tl-steel" strokeWidth={2.4} strokeDasharray="13 6" />
      </g>
      <path d="M154,-44H196V44H154Z" {...metal} />
      <path d="M196,-34H290V34H196Z" {...body} />
      <g className="sl-part" data-part="p1">
        <path d="M236,-18H82C74,-18 70,-9 70,0S74,18 82,18H236Z" className="fill-tl-bg" />
        <Pressure id="sl-dots-2" level={0.5} d="M236,-18H82C74,-18 70,-9 70,0S74,18 82,18H236Z" />
      </g>
      <g className="sl-part" data-part="p2">
        <path d="M206,-31H84C66,-31 58,-15 58,0S66,31 84,31H206V18H86C76,18 71,9 71,0S76,-18 86,-18H206Z" className="fill-tl-hover stroke-tl-cyan" strokeWidth={1.7} />
        <path d="M206,-31H84C66,-31 58,-15 58,0S66,31 84,31H206V18H86C76,18 71,9 71,0S76,-18 86,-18H206Z" className="fill-tl-amber" fillOpacity={px(0.5 * glow)} />
        <g ref={dots} className="fill-tl-fg" opacity={ions > 0.01 ? 1 : 0}>
          {IONS.map((i) => <circle key={`${i.s}${i.side}`} cx={i.s} cy={i.side * 24} r={2.2} />)}
        </g>
      </g>
      <g className="sl-part" data-part="p3">
        <rect x={86} y={-6.5} width={160} height={13} className="fill-tl-bg stroke-tl-amber" strokeWidth={1.3} />
        <path d={zigzag(90, 200, 0, 3.4, 11)} fill="none" className="stroke-tl-amber" strokeWidth={1.8} opacity={running ? 1 : 0.3} />
      </g>
      <Leads from={246} count={4} />
    </>
  );
});
