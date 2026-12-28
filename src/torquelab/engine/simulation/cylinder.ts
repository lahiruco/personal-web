/**
 * What happens inside one cylinder during one cycle.
 *
 * The simulator works out torque from average efficiencies. This module draws
 * the pressure curve behind that number: compression, ignition delay,
 * premixed and mixing-controlled burn, expansion.
 *
 * The curve and the simulator always agree. For a given burn shape, work on
 * the piston is proportional to the heat that stays in the gas, so the heat is
 * scaled until the area inside the p–V loop equals the indicated torque the
 * simulator already calculated. The rest of the fuel's energy is what the
 * walls take and what never burns.
 *
 * Teaching simplifications: one gas zone, constant specific heats, one main
 * injection (no pilot), and valves treated as closed from bottom dead centre
 * to bottom dead centre. Pumping work is part of the friction model.
 */
import type { EngineGeometry } from '@/torquelab/types';
import { cylinderVolumeM3 } from '../calculations/geometry';
import { pulseForMassMs, NOZZLE } from '../calculations/injector';
import { DIESEL_LHV, chargeTempK, optimalRailBar, type EngineConstants } from './physics';
import type { SimOutputs } from './types';

const GAMMA = 1.33;
const R_GAS = 287; // J/(kg·K)
/** Heat the fresh charge picks up from hot ports and leftover gas, K */
const CHARGE_HEATING_K = 40;
/** Time from injection to the first burning, ms (warm engine) */
export const IGNITION_DELAY_MS = 0.5;
/** Fuel vaporised and mixed during the delay, which then burns almost at once, mg */
const PREMIXED_MG = 4;
const STEP_DEG = 1;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface CylinderCycle {
  /** Crank angle, ° after TDC of the firing stroke, from −180 to 180 */
  deg: number[];
  /** Pressure with combustion, bar absolute */
  bar: number[];
  /** Pressure from compression alone, bar absolute */
  motoredBar: number[];
  /** Cylinder volume, cm³ */
  volumeCc: number[];
  /** Mean gas temperature, K */
  tempK: number[];
  /** Heat released to the gas, J per degree of crank rotation */
  heatRate: number[];
  /** Whether fuel is being injected this cycle */
  firing: boolean;
  /** Start and end of injection, ° after TDC */
  soiDeg: number;
  eoiDeg: number;
  /** Start of combustion, ° after TDC */
  socDeg: number;
  /** Angle by which half the heat has been released, ° after TDC */
  ca50Deg: number;
  peakBar: number;
  peakDeg: number;
  peakTempK: number;
  /** Fastest pressure rise, bar per degree: what you hear as diesel knock */
  maxRiseBarPerDeg: number;
  /** Net work on the piston in one cycle, J */
  workJ: number;
  /** Share of the fuel's energy that stays in the gas as heat, 0–1 */
  heatShare: number;
}

export interface BurnShape {
  socDeg: number;
  /** Share of the fuel that burns in the fast premixed spike, 0–1 */
  premixed: number;
  premixedDeg: number;
  mainDeg: number;
}

/** Wiebe function: cumulative share burned. */
const wiebe = (deg: number, start: number, duration: number, m: number) =>
  deg <= start ? 0 : 1 - Math.exp(-5 * ((deg - start) / duration) ** (m + 1));

export function burnedShare(deg: number, b: BurnShape): number {
  return b.premixed * wiebe(deg, b.socDeg, b.premixedDeg, 1.5) + (1 - b.premixed) * wiebe(deg, b.socDeg, b.mainDeg, 1);
}

/** When and how fast this injection burns. */
export function burnShape(rpm: number, fuelMg: number, timingDeg: number, railBar: number, c: EngineConstants): BurnShape {
  const degPerMs = rpm * 0.006;
  const atomisation = clamp(optimalRailBar(rpm, fuelMg, c) / Math.max(150, railBar), 0.85, 1.6);
  return {
    socDeg: -timingDeg + IGNITION_DELAY_MS * degPerMs,
    premixed: clamp(PREMIXED_MG / Math.max(1, fuelMg), 0.05, 0.5),
    premixedDeg: 4 + degPerMs * 0.2,
    // More fuel takes longer to mix; coarse spray from low rail pressure is slower still.
    mainDeg: (24 + 0.32 * fuelMg + 0.0015 * rpm) * atomisation,
  };
}

/** The cycle the simulator is running at this instant. */
export function cylinderCycle(out: SimOutputs, geometry: EngineGeometry, c: EngineConstants): CylinderCycle {
  const rpm = Math.max(1, out.rpm);
  const fuelMg = out.fuelMg;
  const firing = fuelMg > 0.05 && out.rpm > 50;
  const burn = burnShape(rpm, fuelMg, out.op.timingDeg, out.railBar, c);

  const n = Math.round(360 / STEP_DEG) + 1;
  const deg = Array.from({ length: n }, (_, i) => -180 + i * STEP_DEG);
  const vol = deg.map((d) => cylinderVolumeM3(geometry, d));

  // Start of compression: the pressure that packs the simulator's air mass into the full cylinder.
  const massKg = out.op.airMassMg * 1e-6;
  const p0 = (massKg * R_GAS * (chargeTempK(out.boostBar, c) + CHARGE_HEATING_K)) / vol[0];
  const motored = vol.map((v) => p0 * (vol[0] / v) ** GAMMA);

  // Extra pressure and work per joule released with this burn shape. Both are
  // proportional to the heat, so one pass gives the exact scale needed.
  const share = deg.map((d) => (firing ? burnedShare(d, burn) : 0));
  const perJ = new Array<number>(n).fill(0);
  for (let i = 1; i < n; i++) {
    const vm = (vol[i] + vol[i - 1]) / 2;
    const atMid = perJ[i - 1] * (vol[i - 1] / vm) ** GAMMA + ((GAMMA - 1) * (share[i] - share[i - 1])) / vm;
    perJ[i] = atMid * (vm / vol[i]) ** GAMMA;
  }
  // Energy balance bottom to bottom: work = heat released − rise in internal energy.
  const workPerJ = share[n - 1] - (perJ[n - 1] * vol[n - 1]) / (GAMMA - 1);

  // Four-stroke: each cylinder does its work once every two revolutions.
  const workJ = firing ? (out.indicatedTorqueNm * 4 * Math.PI) / c.cylinders : 0;
  const heatJ = firing && workPerJ > 0 ? workJ / workPerJ : 0;

  const pa = motored.map((p, i) => p + heatJ * perJ[i]);
  const bar = pa.map((p) => p / 1e5);
  const tempK = pa.map((p, i) => (massKg > 0 ? (p * vol[i]) / (massKg * R_GAS) : c.ambientK));

  let peak = 0;
  let rise = 0;
  let half = burn.socDeg;
  for (let i = 0; i < n; i++) {
    if (bar[i] > bar[peak]) peak = i;
    if (i > 0) {
      rise = Math.max(rise, (bar[i] - bar[i - 1]) / STEP_DEG);
      if (share[i - 1] < 0.5 && share[i] >= 0.5) half = deg[i - 1] + ((0.5 - share[i - 1]) / (share[i] - share[i - 1])) * STEP_DEG;
    }
  }

  const openMs = firing ? pulseForMassMs(Math.max(out.railBar, NOZZLE.cylinderBar + 50), fuelMg) - NOZZLE.openingDelayMs : 0;
  return {
    deg,
    bar,
    motoredBar: motored.map((p) => p / 1e5),
    volumeCc: vol.map((v) => v * 1e6),
    tempK,
    heatRate: share.map((s, i) => (i ? (heatJ * (s - share[i - 1])) / STEP_DEG : 0)),
    firing,
    soiDeg: -out.op.timingDeg,
    eoiDeg: -out.op.timingDeg + openMs * rpm * 0.006,
    socDeg: burn.socDeg,
    ca50Deg: half,
    peakBar: bar[peak],
    peakDeg: deg[peak],
    peakTempK: Math.max(...tempK),
    maxRiseBarPerDeg: rise,
    workJ,
    heatShare: firing ? heatJ / (fuelMg * 1e-6 * DIESEL_LHV) : 0,
  };
}

/** Value of a per-degree channel at any crank angle in −180…180. */
export function sampleCycle(values: number[], deg: number): number {
  const x = clamp((deg + 180) / STEP_DEG, 0, values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(x));
  return values[i] + (values[i + 1] - values[i]) * (x - i);
}

/** Work per cycle from the area of the p–V loop, J. Independent check of `workJ`. */
export function loopWorkJ(cy: Pick<CylinderCycle, 'bar' | 'volumeCc'>): number {
  let w = 0;
  for (let i = 1; i < cy.bar.length; i++) w += ((cy.bar[i] + cy.bar[i - 1]) / 2) * 1e5 * (cy.volumeCc[i] - cy.volumeCc[i - 1]) * 1e-6;
  return w;
}
