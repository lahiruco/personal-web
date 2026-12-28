'use client';

import { memo, useRef } from 'react';
import { sample } from '@/torquelab/engine/sensors';
import { Leads, Streaks, chipBox, clamp01, body, metal, useTurns, wire, zigzag, type CutawayProps } from './kit';

const PATHS = [10, 28, 46, 64, 82, 100, 118, 136].map((s) => `M${s},-94V94`);

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { dirty, powered } = cycle.phys;
  const { flow } = cycle.motion;
  const heat = useRef<SVGEllipseElement>(null);
  const sensors = useRef<(SVGRectElement | null)[]>([]);
  useTurns(clock, (_, turn) => {
    // Square-root law of the hot film; the sign gives the direction.
    const f = sample(flow, turn);
    const lean = Math.sign(f) * Math.sqrt(Math.min(1, Math.abs(f) / 60)) * (dirty ? 0.7 : 1);
    heat.current?.setAttribute('cy', (22 * lean).toFixed(1));
    sensors.current.forEach((el, i) => el?.setAttribute('fill-opacity', (powered ? clamp01(0.4 + (i ? 0.6 : -0.6) * lean) : 0).toFixed(2)));
  });
  return (
    <>
      <g className="sl-part" data-part="p1">
        <path d="M0,-94H152V94H0Z" className="fill-tl-bg" />
        <path d="M152,-94H166V-42H152ZM152,42H166V94H152Z" {...metal} />
      </g>
      <path d="M72,-40H172V40H72Z" className="fill-tl-panel stroke-tl-steel" strokeWidth={1.2} />
      <g className="sl-part" data-part="p2">
        <ellipse ref={heat} cx={101} rx={27} ry={30} className="fill-tl-amber" fillOpacity={powered ? 0.2 : 0} />
        <rect x={82} y={-7} width={38} height={14} className="fill-tl-bg stroke-tl-amber" strokeWidth={1.5} />
        <path d={zigzag(85, 117, 0, 4, 5)} fill="none" className="stroke-tl-amber" strokeWidth={2} opacity={powered ? 1 : 0.35} />
      </g>
      <g className="sl-part" data-part="p3">
        {[-26, 26].map((n, i) => (
          <g key={n}>
            <rect x={90} y={n - 5} width={34} height={10} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.5} />
            <rect ref={(el) => void (sensors.current[i] = el)} x={90} y={n - 5} width={34} height={10} className="fill-tl-amber" />
          </g>
        ))}
        <path {...wire} d="M124,-26H150L168,-12H184M124,26H150L168,12H184M120,0H184" />
      </g>
      <g className="sl-part" data-part="p1">
        <Streaks clock={clock} paths={PATHS} rate={(turn) => sample(flow, turn) * 24} />
      </g>
      {dirty > 0 && (
        <g className="sl-part fill-tl-dim stroke-tl-red" data-part="p2" strokeWidth={0.8}>
          <path d="M80,-9L88,-12L94,-8L102,-12L110,-9L119,-12L123,-5L120,2L124,8L114,11L107,8L98,12L91,9L83,11L79,4L82,-2Z" fillOpacity={0.85} />
        </g>
      )}
      <g className="sl-part" data-part="p3">
        <path d="M166,-46H290V46H166Z" {...body} />
        <rect x={184} y={-32} width={64} height={64} {...chipBox} />
        <path d="M197,-20H235M197,-10H235M197,0H235M197,10H235M197,20H235" className="stroke-tl-line2" strokeWidth={3} />
        <Leads from={248} count={3} />
      </g>
    </>
  );
});
