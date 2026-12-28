'use client';

import { memo } from 'react';
import { Leads, MotorUnit, Streaks, body, metal, px, zigzag, type CutawayProps } from './kit';

export const Cutaway = memo(function Cutaway({ cycle, clock }: CutawayProps) {
  const { position, air, share } = cycle.phys;
  const running = cycle.state.key === 'running';
  const x = px(-26 * position);
  const amps = cycle.readouts.find((r) => r.id === 'motorA')?.value ?? 0;
  const stuck = cycle.state.fault === 'part';
  return (
    <>
      <g className="sl-part" data-part="p2">
        <path d="M0,-94H56V94H0Z" className="fill-tl-bg" />
        <path d="M0,-94H56V94H0Z" className="fill-tl-amber" fillOpacity={0.1} />
        <path d="M66,-94H124V94H66Z" className="fill-tl-bg" />
        <Streaks tone="hot" clock={clock} rate={running ? 90 : 0} strength={0.7} paths={['M10,-94V94', 'M44,-94V-60']} />
        {/* Exhaust that gets past the valve */}
        <Streaks tone="hot" clock={clock} rate={running ? 900 * share : 0} strength={share > 0.005 ? 0.35 + 1.6 * share : 0} width={1.2 + 3 * share} paths={['M44,-60C44,-28 50,-24 62,-24S78,-50 78,-94', 'M20,94V56C20,30 44,24 62,24S92,-20 92,-94']} />
        <Streaks clock={clock} rate={running ? air * 9 : 0} strength={0.35 + air / 50} paths={['M74,94V34', 'M88,94V20C88,0 84,-40 84,-94', 'M102,94V-94', 'M116,94V-94']} />
        <path d="M56,-94H66V-26H56ZM56,26H66V94H56Z" {...metal} />
        <path d="M124,-94H138V-7H124ZM124,7H138V94H124Z" {...metal} />
      </g>
      <path d="M138,-46H290V46H138Z" {...body} />
      <g className="sl-part" data-part="p2">
        <g className="sl-glide" style={{ transform: `translate(${x}px, 0px)` }}>
          <path d="M44,-32C52,-30 54,-26 56,-26V26C54,26 52,30 44,32Z" className="fill-tl-steel stroke-tl-fg" strokeWidth={1} />
          <path d="M56,-4.5H160V4.5H56Z" className="fill-tl-steel stroke-tl-bg" />
          <path d="M154,-16H159V16H154Z" className="fill-tl-steel" />
        </g>
        <path d={zigzag(139, 153 + x * 0.45, 0, 11, 3)} fill="none" className="stroke-tl-fg" strokeWidth={1.5} opacity={0.7} />
      </g>
      {stuck && <path d="M50,-38L58,-30L68,-34L70,-24L62,-20L54,-24L46,-28ZM48,38L58,32L68,36L71,24L62,20L52,25L45,30Z" className="fill-tl-dim stroke-tl-red" strokeWidth={1.4} />}
      <MotorUnit clock={clock} s={168} amps={amps} position={position} sensorS={236} />
      <path d="M222,0H236" className="stroke-tl-steel" strokeWidth={3} />
      <Leads from={266} count={5} />
    </>
  );
});
