'use client';

import { memo, useRef } from 'react';
import { sample } from '@/torquelab/engine/sensors';
import { Leads, Pressure, Streaks, clamp01, hollow, metal, useTurns, zigzag, type CutawayProps } from './kit';

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { lift, valve, amps } = cycle.motion;
  const level = cycle.phys.pressure / 1800;
  const reach = 20 + 28 * Math.sqrt(level);
  const needle = useRef<SVGGElement>(null);
  const armature = useRef<SVGGElement>(null);
  const field = useRef<SVGGElement>(null);
  const spray = useRef<SVGGElement>(null);
  const chamber = useRef<SVGGElement>(null);
  const drain = useRef<SVGGElement>(null);
  const stuck = cycle.state.fault === 'part';
  useTurns(clock, (_, turn) => {
    const up = sample(lift, turn);
    const open = sample(valve, turn);
    needle.current?.setAttribute('transform', `translate(${(7 * up).toFixed(2)} 0)`);
    armature.current?.setAttribute('transform', `translate(${(6 * open).toFixed(2)} 0)`);
    if (spray.current) spray.current.style.opacity = up.toFixed(2);
    if (chamber.current) chamber.current.style.opacity = (1 - 0.75 * open).toFixed(2);
    if (drain.current) drain.current.style.opacity = open.toFixed(2);
    if (field.current) field.current.style.opacity = clamp01(sample(amps, turn) / 18).toFixed(2);
  });
  return (
    <>
      <g ref={spray} className="sl-part" data-part="p3">
        <path d={`M47,-4L${47 - reach},-26V26L47,4Z`} className="fill-tl-fg" fillOpacity={0.1} />
        <Streaks clock={clock} rate={1500} paths={[-22, -11, 0, 11, 22].map((n) => `M47,${n / 6}L${47 - reach},${n}`)} />
      </g>
      <path d="M44,-7L76,-22H92V-40H226V-48H290V48H226V40H92V22H76L44,7Z" className="fill-tl-raised stroke-tl-steel" strokeWidth={1.4} />
      {/* Fuel at rail pressure */}
      <g className="sl-part" data-part="p3">
        <path d="M144,-94V-40H156V-94" className="fill-tl-raised stroke-tl-steel" strokeWidth={1.4} />
        <path d="M146,-94H154V-15H170V15H84L58,4H50V-4H58L84,-15H146Z" {...hollow} />
        <Pressure id="sl-dots-1" level={level} d="M146,-94H154V-15H170V15H84L58,4H50V-4H58L84,-15H146Z" />
      </g>
      <g className="sl-part" data-part="p3">
        <g ref={needle}>
          <path d="M51,0L62,-6H140V-13H172V13H140V6H62Z" className="fill-tl-steel stroke-tl-bg" strokeWidth={1.2} />
        </g>
      </g>
      <g className="sl-part" data-part="p2">
        <path d="M170,-14H195V-4H200V4H195V14H170Z" {...hollow} />
        <g ref={chamber}><Pressure id="sl-dots-2" level={level} d="M180,-13H194V-3H199V3H194V13H180Z" /></g>
        <path d="M200,-24H214V24H200V9H204V-9H200Z" className="fill-tl-bg" />
        <path d="M203,-94V-48M213,-94V-48" className="stroke-tl-steel" strokeWidth={1.4} />
        <path d="M204,-94H212V-10H204Z" className="fill-tl-bg" />
        <g ref={drain}><Streaks clock={clock} rate={900} paths={['M202,-6L208,-14V-94']} /></g>
        <g ref={armature}>
          <circle cx={201} r={6} className={stuck ? 'fill-tl-dim stroke-tl-red' : 'fill-tl-fg stroke-tl-bg'} strokeWidth={stuck ? 2 : 1} />
          <path d="M207,-2.5H220V-30H227V30H220V2.5H207Z" className="fill-tl-steel stroke-tl-bg" />
        </g>
      </g>
      <g className="sl-part" data-part="p1">
        <path d="M236,-44H284V44H236V32H274V14H236V-14H274V-32H236Z" {...metal} />
        <path d={zigzag(228, 268, 0, 6, 4)} fill="none" className="stroke-tl-steel" strokeWidth={1.8} />
        {[0, 1, 2, 3].flatMap((i) => [-28, -18.5, 18.5, 28].map((n) => <circle key={`${i}${n}`} cx={241 + i * 9} cy={n} r={3.7} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.4} />))}
        <g ref={field} fill="none" className="stroke-tl-green" strokeWidth={1.5} strokeDasharray="5 3">
          <path d="M224,-38H278V-9H224ZM224,38H278V9H224Z" />
        </g>
        <Leads from={280} count={2} />
      </g>
    </>
  );
});
