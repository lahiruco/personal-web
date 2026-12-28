import { ECU_AT, MAP_POINTS, MAP_SIZE } from '@/torquelab/data/sensors/map';

const { length: L, width: W } = MAP_SIZE;

/**
 * Top view of a right-hand-drive car, front to the left. Phones turn it so the
 * front points up. `active` draws that component's signal path to the ECU.
 */
export function VehicleMap({ tall, active, actuator }: { tall: boolean; active: string; actuator: boolean }) {
  const p = MAP_POINTS[active];
  const [ex, ey] = ECU_AT;
  // The arrow shows which way the signal goes: to the ECU, or out to the actuator.
  const angle = (Math.atan2(ey - p[1], ex - p[0]) * 180) / Math.PI + (actuator ? 180 : 0);
  return (
    <svg viewBox={tall ? `0 0 ${W} ${L}` : `0 ${-W / 2} ${L} ${W}`} className="block h-auto w-full" aria-hidden>
      <g transform={tall ? `matrix(0 1 -1 0 ${W / 2} 0)` : undefined}>
        {/* Tyres */}
        {[172, 640].flatMap((x) => [-1, 1].map((d) => <rect key={`${x}${d}`} x={x} y={d > 0 ? 164 : -200} width={92} height={36} rx={8} className="fill-tl-bg stroke-tl-steel" strokeWidth={1.4} />))}
        {/* Body */}
        <path d="M24,0C24,-92 38,-150 72,-172C104,-190 142,-192 164,-190C176,-158 260,-158 272,-190H632C644,-158 730,-158 742,-188C800,-184 828,-162 834,-120V120C828,162 800,184 742,188C730,158 644,158 632,190H272C260,158 176,158 164,190C142,192 104,190 72,172C38,150 24,92 24,0Z" className="fill-tl-raised stroke-tl-steel" strokeWidth={1.8} />
        <path d="M40,-112C42,-140 58,-158 84,-166L78,-130ZM40,112C42,140 58,158 84,166L78,130Z" className="fill-tl-bg stroke-tl-line2" />
        <path d="M818,-150V-104H806V-146ZM818,150V104H806V146Z" className="fill-tl-bg stroke-tl-line2" />
        {/* Engine bay and cabin */}
        <path d="M58,-148H420V148H58Z" className="fill-tl-panel stroke-tl-line2" />
        <path d="M436,-160C470,-168 600,-168 668,-152V152C600,168 470,168 436,160Z" className="fill-tl-bg stroke-tl-line2" strokeWidth={1.4} />
        <path d="M436,-160C426,-60 426,60 436,160M668,-152C690,-60 690,60 668,152" fill="none" className="stroke-tl-dim" strokeWidth={1.4} />
        {/* Seats, dashboard, steering wheel */}
        <g className="fill-tl-raised stroke-tl-line2" strokeWidth={1.2}>
          <rect x={584} y={-128} width={62} height={76} rx={10} />
          <rect x={584} y={34} width={62} height={76} rx={10} />
          <path d="M448,-150H474C484,-90 484,90 474,150H448Z" />
        </g>
        <ellipse cx={502} cy={-92} rx={7} ry={32} fill="none" className="stroke-tl-dim" strokeWidth={3} />

        {/* Radiator, engine, gearbox */}
        <path d="M64,-92H78V92H64ZM64,-60H78M64,-30H78M64,0H78M64,30H78M64,60H78" className="fill-tl-bg stroke-tl-steel" />
        <path d="M78,-20H104M78,20H104" className="stroke-tl-dim" strokeWidth={5} />
        <path d="M100,-48H330V-58H346V58H330V48H100Z" className="fill-tl-hover stroke-tl-steel" strokeWidth={1.5} />
        {[150, 202, 254, 306].map((x) => <circle key={x} cx={x} r={21} className="fill-tl-bg stroke-tl-line2" strokeWidth={1.4} />)}
        <path d="M346,-44L420,-30H432V30H420L346,44Z" className="fill-tl-hover stroke-tl-line2" strokeWidth={1.4} />
        <path d="M432,-5H830V5H432Z" className="fill-tl-panel stroke-tl-line2" />
        {/* Fuel rail with four pipes, and its pump */}
        <path d="M150,-84V-20M202,-84V-20M254,-84V-20M306,-84V-20" className="stroke-tl-line2" strokeWidth={2} />
        <path d="M112,-84H318" className="stroke-tl-steel" strokeWidth={7} strokeLinecap="round" />
        <rect x={92} y={-106} width={38} height={44} className="fill-tl-bg stroke-tl-steel" />
        {/* Air: filter, turbo, intercooler, manifold */}
        <g fill="none" className="stroke-tl-line2" strokeWidth={15} strokeLinejoin="round">
          <path d="M92,104H278M312,112V136H48V-128H330" />
        </g>
        <g fill="none" className="stroke-tl-fg" strokeWidth={1.4} strokeDasharray="8 9" opacity={0.45}>
          <path d="M92,104H278M312,112V136H48V-128H330" />
        </g>
        <rect x={64} y={82} width={36} height={44} className="fill-tl-bg stroke-tl-steel" />
        <path d="M40,-70H56V70H40Z" className="fill-tl-bg stroke-tl-steel" />
        {/* Exhaust and EGR pipe */}
        <g fill="none" strokeLinejoin="round">
          <path d="M140,62H296L312,84M384,-74V62H320M384,-74V-118L340,-128M330,92H790V150H826" className="stroke-tl-line2" strokeWidth={11} />
          <path d="M140,62H296L312,84M384,-74V62H320M330,92H790V150H826" className="stroke-tl-amber" strokeWidth={1.6} strokeDasharray="4 8" opacity={0.6} />
        </g>
        <circle cx={312} cy={92} r={25} className="fill-tl-bg stroke-tl-steel" strokeWidth={1.5} />
        <rect x={536} y={76} width={76} height={32} rx={14} className="fill-tl-hover stroke-tl-steel" />
        <rect x={704} y={74} width={66} height={36} rx={14} className="fill-tl-hover stroke-tl-line2" />
        {/* Pedal */}
        <path d="M524,-112H534V-72H524Z" className="fill-tl-hover stroke-tl-steel" />

        {/* ECU and the signal path of the chosen component */}
        <path d={`M${p[0]},${p[1]}L${ex},${ey}`} fill="none" className="sl-live stroke-tl-cyan" strokeWidth={2.4} />
        <path d="M-7,-7L7,0L-7,7Z" transform={`translate(${((p[0] + ex) / 2).toFixed(1)} ${((p[1] + ey) / 2).toFixed(1)}) rotate(${angle.toFixed(1)})`} className="fill-tl-cyan" />
        <rect x={ex - 27} y={ey - 19} width={54} height={38} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.6} />
      </g>
      <text x={tall ? W / 2 - ey : ex} y={tall ? ex + 4 : ey + 4} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-tl-fg">ECU</text>
    </svg>
  );
}
