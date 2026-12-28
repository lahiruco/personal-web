/** Plain-language explanations for the "Inside the cylinder" view. */
import type { CylinderCycle, SimOutputs } from '@/torquelab/engine/simulation';

/** Peak pressure a modern passenger-car diesel is typically built to stand, bar. A teaching guide, not a rating. */
export const PEAK_PRESSURE_GUIDE_BAR = 180;

/** How far injection can sit from the optimum before we call it early or late, ° */
const TIMING_WINDOW_DEG = 3.5;

export type CycleReading = 'off' | 'motoring' | 'good' | 'early' | 'late';

export const READINGS: Record<CycleReading, { title: string; body: string }> = {
  off: {
    title: 'Start the engine to see the pressure curve',
    body: 'Every push on the piston comes from gas pressure. Once the engine turns, this shows how that pressure builds and falls.',
  },
  motoring: {
    title: 'No fuel: the air is only being squeezed',
    body: 'The piston compresses the air, and the air pushes back almost as hard on the way down. The pushes cancel out, so the engine makes no torque.',
  },
  good: {
    title: 'The push lands at the right moment',
    body: 'Pressure peaks just after top dead centre. The piston has started to move down and the crank has some leverage, so more of the heat becomes torque.',
  },
  early: {
    title: 'Burning too early',
    body: 'Pressure climbs while the piston is still coming up, so the gas fights the crank. The peak is higher and hotter, but torque falls. The engine works harder for less.',
  },
  late: {
    title: 'Burning too late',
    body: 'The piston is already moving away when the fuel burns. The gas has more room, so pressure stays low. Torque falls and more heat leaves through the exhaust.',
  },
};

export function explainCycle(out: SimOutputs, cy: CylinderCycle): { id: CycleReading; title: string; body: string } {
  const offset = out.op.timingDeg - out.op.timingOptimalDeg;
  const id: CycleReading =
    out.phase === 'off' ? 'off' : !cy.firing ? 'motoring' : offset > TIMING_WINDOW_DEG ? 'early' : offset < -TIMING_WINDOW_DEG ? 'late' : 'good';
  return { id, ...READINGS[id] };
}

export type Stroke = 'intake' | 'compression' | 'power' | 'exhaust';

export const STROKES: { id: Stroke; label: string; from: number; explain: string }[] = [
  { id: 'intake', label: 'Intake', from: -360, explain: 'The intake valve is open and the piston draws in fresh air.' },
  { id: 'compression', label: 'Compression', from: -180, explain: 'Both valves are shut. Squeezing the air makes it hot enough to light diesel.' },
  { id: 'power', label: 'Power', from: 0, explain: 'Burning fuel raises the pressure and pushes the piston down.' },
  { id: 'exhaust', label: 'Exhaust', from: 180, explain: 'The exhaust valve is open and the piston pushes the burnt gas out.' },
];

/** The stroke at a crank angle in −360…360 (0 = firing top dead centre). */
export const strokeAt = (deg: number) => STROKES[Math.min(3, Math.max(0, Math.floor((deg + 360) / 180)))];

export const CYCLE_HELP = {
  peak: 'Highest gas pressure in the cylinder during one cycle.',
  peakAt: 'Where the highest pressure falls. A little after top dead centre gives the most torque.',
  injection: 'When the injector opens, from the injection timing map.',
  burn: 'When the fuel starts to burn. It takes about half a millisecond to heat up and light.',
  work: 'Energy the gas gives the piston in one cycle. It equals the area inside the pressure–volume loop.',
  ca50: 'Angle by which half of the heat has been released.',
  temp: 'Highest average gas temperature. The flame itself is hotter. Higher means more NOx.',
  rise: 'Fastest pressure rise. A steeper rise makes the diesel knock louder.',
  heat: 'Share of the fuel’s energy that stays in the gas. The rest is lost to the cylinder walls or never burns.',
};
