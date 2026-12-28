'use client';

import { memo } from 'react';
import { Field, Leads, Streaks, body, clamp01, metal, px, zigzag, type CutawayProps } from './kit';

const LINES = [50, 59, 68, 77];

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { open, flow, blocked } = cycle.phys;
  const amps = Math.abs(cycle.readouts.find((r) => r.id === 'coilA')?.value ?? 0);
  // Current pushes the plunger across the passage; the spring pulls it back.
  const tip = px(44 + 38 * clamp01(open));
  return (
    <>
      <path d="M22,-94H102V-40H290V40H102V94H22Z" {...body} />
      <g className="sl-part" data-part="p2">
        <path d="M44,-94H82V94H44Z" className="fill-tl-bg stroke-tl-line2" strokeWidth={1.2} />
        <Streaks clock={clock} rate={flow * 620} strength={0.35 + flow} paths={LINES.map((s) => `M${s},-94V-17`)} />
        {LINES.map((s) => (
          <g key={s} opacity={s < tip - 2 ? 1 : 0}>
            <Streaks clock={clock} rate={(flow * 620) / Math.max(0.25, open)} strength={0.35 + flow} paths={[`M${s},-17V94`]} />
          </g>
        ))}
        <path d="M44,-70H82M44,-62H82M50,-74V-58M57,-74V-58M64,-74V-58M71,-74V-58M78,-74V-58" className="stroke-tl-steel" strokeWidth={1.2} />
        {blocked > 0 && <path d="M52,-79L60,-75L70,-79L83,-74V-56L74,-53L66,-57L56,-54L51,-60L55,-67Z" className="fill-tl-dim stroke-tl-red" strokeWidth={1.5} />}
        <path d="M82,-17H176V17H82Z" className="fill-tl-bg stroke-tl-line2" />
      </g>
      <g className="sl-part" data-part="p2">
        <g className="sl-glide" style={{ transform: `translate(${tip}px, 0px)` }}>
          <path d="M0,-15H42V-6H86V6H42V15H0Z" className="fill-tl-steel stroke-tl-bg" />
          <path d="M84,-15H89V15H84Z" className="fill-tl-fg" />
          <path d="M89,-9H124V9H89Z" className="fill-tl-steel stroke-tl-bg" />
        </g>
      </g>
      <g className="sl-part" data-part="p3">
        <path d="M130,-17H135V-7H130ZM130,7H135V17H130Z" {...metal} />
        <path d={zigzag(136, 84 + tip, 11.5, 4.5, 4)} fill="none" className="stroke-tl-cyan" strokeWidth={1.8} />
        <path d={zigzag(136, 84 + tip, -11.5, 4.5, 4)} fill="none" className="stroke-tl-cyan" strokeWidth={1.8} />
      </g>
      <g className="sl-part" data-part="p1">
        <path d="M178,-36H258V36H178V13H248V-13H178Z" {...metal} />
        {[0, 1, 2, 3, 4, 5].flatMap((i) => [-29, -20, 20, 29].map((n) => <circle key={`${i}${n}`} cx={187 + i * 10.6} cy={n} r={3.8} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.4} />))}
        <Field strength={amps / 1.6} paths={['M172,-37H254V-6H172ZM172,37H254V6H172Z']} />
        <Leads from={258} count={2} />
      </g>
    </>
  );
});
