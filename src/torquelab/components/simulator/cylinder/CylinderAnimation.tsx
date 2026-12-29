import { useT } from '@/i18n/client';
import type { EngineGeometry } from '@/torquelab/types';
import { ROD_TO_STROKE, pistonTravelMm } from '@/torquelab/engine/calculations/geometry';
import { sampleCycle, type CylinderCycle } from '@/torquelab/engine/simulation';
import { strokeAt } from '@/torquelab/data/simulator/cylinder';

const W = 240;
const H = 400;
const CX = W / 2;
const HEAD_Y = 62;
const PIN_DROP = 26;

/** Gas colour by temperature: cool blue → amber → near white. */
const STOPS: [number, [number, number, number]][] = [
  [320, [30, 62, 84]],
  [900, [96, 74, 66]],
  [1300, [190, 92, 40]],
  [1800, [255, 160, 40]],
  [2300, [255, 226, 160]],
];
function gasColour(k: number): string {
  const t = Math.min(2300, Math.max(320, k));
  const i = Math.max(1, STOPS.findIndex(([s]) => t <= s));
  const [a, ca] = STOPS[i - 1];
  const [b, cb] = STOPS[i];
  const f = (t - a) / (b - a);
  return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * f)).join(',')})`;
}

function Valve({ x, lift, colour }: { x: number; lift: number; colour: string }) {
  const y = HEAD_Y + lift;
  return (
    <g stroke={colour} fill={colour}>
      <line x1={x} x2={x} y1={y - 44} y2={y - 4} strokeWidth={3} />
      <path d={`M${x - 14},${y} L${x + 14},${y} L${x + 3},${y - 8} L${x - 3},${y - 8} Z`} strokeWidth={1} />
    </g>
  );
}

/** One cylinder drawn to the engine's own bore and stroke. */
export function CylinderAnimation({ deg, cycle, geometry }: { deg: number; cycle: CylinderCycle; geometry: EngineGeometry }) {
  const tr = useT();
  const { boreMm, strokeMm, compressionRatio } = geometry;
  const k = Math.min(112 / boreMm, 108 / strokeMm);
  const bore = boreMm * k;
  const stroke = strokeMm * k;
  const rod = stroke * ROD_TO_STROKE;
  const left = CX - bore / 2;

  const crown = HEAD_Y + stroke / (compressionRatio - 1) + pistonTravelMm(strokeMm, deg) * k;
  const crankY = HEAD_Y + stroke / (compressionRatio - 1) + PIN_DROP + rod + stroke / 2;
  const t = (deg * Math.PI) / 180;
  const jx = CX + (stroke / 2) * Math.sin(t);
  const jy = crankY - (stroke / 2) * Math.cos(t);
  const pinY = crown + PIN_DROP;

  const stroke4 = strokeAt(deg);
  const closed = deg >= -180 && deg <= 180;
  const gas = closed ? gasColour(sampleCycle(cycle.tempK, deg)) : stroke4.id === 'intake' ? gasColour(330) : gasColour(850);
  const lift = (from: number) => (stroke4.from === from ? 11 * Math.sin((Math.PI * (deg - from)) / 180) : 0);
  // Valves can't hit the piston: near top dead centre they are almost shut.
  const intakeLift = Math.min(lift(-360), Math.max(0, crown - HEAD_Y - 2));
  const exhaustLift = Math.min(lift(180), Math.max(0, crown - HEAD_Y - 2));
  const spraying = cycle.firing && deg >= cycle.soiDeg && deg <= cycle.eoiDeg;
  const bowl = `M${CX - bore * 0.3},${crown} Q${CX - bore * 0.27},${crown + 15} ${CX - bore * 0.12},${crown + 14} L${CX},${crown + 7} L${CX + bore * 0.12},${crown + 14} Q${CX + bore * 0.27},${crown + 15} ${CX + bore * 0.3},${crown} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto h-auto w-full max-w-[250px]"
      role="img"
      aria-label={tr(`Cutaway of one cylinder on the ${stroke4.label.toLowerCase()} stroke`)}
    >
      {/* Ports and head */}
      <path d={`M${left - 14},${HEAD_Y} V18 H${left + bore + 14} V${HEAD_Y} Z`} fill="#1c2129" stroke="#2d3440" />
      <path d={`M${CX - 44},${HEAD_Y} q0,-22 -26,-24 h-30`} fill="none" stroke={stroke4.id === 'intake' ? '#2e7f9c' : '#2d3440'} strokeWidth={13} />
      <path d={`M${CX + 44},${HEAD_Y} q0,-22 26,-24 h30`} fill="none" stroke={stroke4.id === 'exhaust' ? '#a8552b' : '#2d3440'} strokeWidth={13} />
      {/* Gas */}
      <rect x={left} y={HEAD_Y} width={bore} height={Math.max(0, crown - HEAD_Y)} fill={gas} />
      {/* Liner */}
      <rect x={left - 14} y={HEAD_Y} width={14} height={stroke + 74} fill="#1c2129" stroke="#2d3440" />
      <rect x={left + bore} y={HEAD_Y} width={14} height={stroke + 74} fill="#1c2129" stroke="#2d3440" />

      {/* Crank and rod */}
      <circle cx={CX} cy={crankY} r={stroke / 2 + 13} fill="none" stroke="#222831" strokeDasharray="2 5" />
      <path
        d={`M${CX + 13 * Math.cos(t)},${crankY + 13 * Math.sin(t)} L${jx + 10 * Math.cos(t)},${jy + 10 * Math.sin(t)} L${jx - 10 * Math.cos(t)},${jy - 10 * Math.sin(t)} L${CX - 13 * Math.cos(t)},${crankY - 13 * Math.sin(t)} Z`}
        fill="#2d3440"
      />
      <circle cx={CX} cy={crankY} r={14} fill="#2d3440" stroke="#808997" />
      <circle cx={CX} cy={crankY} r={3} fill="#9aa5b6" />
      <line x1={CX} y1={pinY} x2={jx} y2={jy} stroke="#5b6575" strokeWidth={11} strokeLinecap="round" />
      <circle cx={jx} cy={jy} r={10} fill="#5b6575" stroke="#9aa5b6" />

      {/* Piston with combustion bowl */}
      <rect x={left + 1} y={crown} width={bore - 2} height={48} fill="#9aa5b6" />
      <path d={bowl} fill={gas} />
      {[19, 25, 31].map((d) => (
        <line key={d} x1={left + 1} x2={left + bore - 1} y1={crown + d} y2={crown + d} stroke="#3a424e" strokeWidth={1.6} />
      ))}
      <circle cx={CX} cy={pinY + 12} r={7} fill="#5b6575" stroke="#3a424e" />

      <Valve x={CX - 38} lift={intakeLift} colour="#808997" />
      <Valve x={CX + 38} lift={exhaustLift} colour="#808997" />

      {/* Injector and spray */}
      <path d={`M${CX - 7},8 H${CX + 7} V${HEAD_Y - 10} L${CX + 3},${HEAD_Y + 2} H${CX - 3} L${CX - 7},${HEAD_Y - 10} Z`} fill={spraying ? '#ffb020' : '#5b6575'} />
      {spraying &&
        [-1, -0.45, 0.45, 1].map((d) => (
          <line key={d} x1={CX} y1={HEAD_Y + 2} x2={CX + d * bore * 0.27} y2={crown + 11} stroke="#ffe08a" strokeWidth={2} strokeLinecap="round" />
        ))}
    </svg>
  );
}
