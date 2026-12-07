/**
 * Generates an engine's stock (baseline) calibration from its profile.
 *
 * The full-load fuel curve is found by inverting the physics model so that,
 * at steady state, the engine reproduces the profile's rated torque curve
 * while respecting the smoke and exhaust-temperature limits. The other maps
 * follow simple, documented strategies. The result is EDUCATIONAL SAMPLE
 * DATA — internally consistent, but not any real vehicle's calibration.
 */
import type { Calibration, EngineProfile, Map1D, Map2D } from '@/torquelab/types';
import { torqueAt } from '../models/referenceCurve';
import {
  AFR_STOICH,
  WARM_COOLANT_C,
  airMassMg,
  baseEfficiency,
  boostCapacityBar,
  egtSteadyC,
  engineConstants,
  frictionTorqueNm,
  indicatedTorqueNm,
  lambdaEfficiency,
  lambdaOf,
  optimalRailBar,
  optimalTimingDeg,
  railEfficiency,
  timingEfficiency,
  type EngineConstants,
} from '../simulation/physics';

/** Stock strategy: run main injection slightly retarded of optimum to limit NOx. */
export const STOCK_TIMING_RETARD_DEG = 2;
/** Stock torque-limiter margin above the rated curve. */
const TORQUE_LIMIT_MARGIN = 1.03;
/** Keep stock full-load EGT this far below the protection threshold. */
const EGT_MARGIN_C = 25;

const FUEL_AXIS = [0, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80];
const PEDAL_AXIS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, step: number) => Number((Math.round(v / step) * step).toFixed(4));

/**
 * Identifies the parts of an engine specification the stock calibration is
 * generated from. If it changes, a saved calibration no longer sits on top of
 * the same stock maps.
 */
export function specFingerprint(p: EngineProfile): string {
  return JSON.stringify([p.geometry, p.induction, p.fuelSystem, p.limits, p.hardware ?? null, p.rated]);
}

export function rpmAxis(p: EngineProfile): number[] {
  const top = Math.ceil((p.limits.redlineRpm + 1) / 250) * 250;
  const axis = [p.limits.idleRpm];
  for (let r = 1000; r <= top; r += 250) if (r > p.limits.idleRpm) axis.push(r);
  return axis;
}

// ── Stock strategies (functions of the operating point) ───────────────────
function stockBoostTarget(rpm: number, fuelMg: number, c: EngineConstants): number {
  if (!c.turbocharged) return 0;
  const speed = clamp((rpm - c.idleRpm) / (c.spoolRpm + 150 - c.idleRpm), 0, 1);
  const highSpeedFall = 1 - 0.08 * clamp((rpm - 3500) / Math.max(1, c.redlineRpm - 3500), 0, 1);
  const load = clamp((fuelMg / c.fuelRefMg - 0.15) / 0.75, 0, 1) ** 0.8;
  return c.maxBoostBar * speed * highSpeedFall * load;
}

function stockLambdaMin(rpm: number, c: EngineConstants): number {
  return 1.32 - 0.1 * clamp((rpm - c.idleRpm) / (2000 - c.idleRpm), 0, 1);
}

function stockTiming(rpm: number, fuelMg: number) {
  return optimalTimingDeg(rpm, fuelMg) - STOCK_TIMING_RETARD_DEG;
}

/** Steady-state operating point for a fuel quantity under stock strategies. */
function steadyPoint(rpm: number, fuelMg: number, c: EngineConstants) {
  const boost = Math.min(stockBoostTarget(rpm, fuelMg, c), boostCapacityBar(rpm, fuelMg, c));
  const air = airMassMg(rpm, boost, c);
  const lambda = lambdaOf(air, fuelMg);
  const opt = optimalTimingDeg(rpm, fuelMg);
  const timing = stockTiming(rpm, fuelMg);
  const rail = optimalRailBar(rpm, fuelMg, c);
  const eff =
    baseEfficiency(rpm, c) *
    lambdaEfficiency(lambda) *
    timingEfficiency(timing, opt) *
    railEfficiency(rail, optimalRailBar(rpm, fuelMg, c));
  const brake = indicatedTorqueNm(fuelMg, eff, c) - frictionTorqueNm(rpm, WARM_COOLANT_C, c);
  const smokeMax = air / (AFR_STOICH * stockLambdaMin(rpm, c));
  return { brake, smokeMax, egt: egtSteadyC(lambda, timing - opt, rpm) };
}

/** Largest fuel quantity in [0, hi] for which `ok(f)` holds (ok assumed monotone). */
function bisectMax(ok: (f: number) => boolean, hi: number): number {
  if (ok(hi)) return hi;
  let lo = 0;
  let up = hi;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + up) / 2;
    if (ok(mid)) lo = mid;
    else up = mid;
  }
  return lo;
}

/** Full-load fuel (mg/stroke) at a given speed under the stock strategy. */
export function stockFullLoadFuel(p: EngineProfile, rpm: number): number {
  const c = engineConstants(p);
  const target = torqueAt(p, Math.min(rpm, p.limits.redlineRpm));
  const fMax = Math.min(3 * c.fuelRefMg, c.injectorMaxMg);
  const smokeOk = bisectMax((f) => f <= steadyPoint(rpm, f, c).smokeMax, fMax);
  const egtOk = bisectMax((f) => steadyPoint(rpm, f, c).egt <= c.egtLimitC - EGT_MARGIN_C, fMax);
  const torqueOk = bisectMax((f) => steadyPoint(rpm, f, c).brake <= target, fMax);
  return Math.min(smokeOk, egtOk, torqueOk);
}

// ── Map builders ──────────────────────────────────────────────────────────
const rpmAx = (values: number[]) => ({ label: 'Engine speed', unit: 'rpm', values });
const fuelAx = { label: 'Injection quantity', unit: 'mg/stroke', values: FUEL_AXIS };

function map2D(
  id: string,
  label: string,
  unit: string,
  description: string,
  xs: number[],
  y: Map2D['y'],
  fn: (x: number, y: number) => number,
): Map2D {
  return {
    kind: '2d',
    id,
    label,
    unit,
    description,
    x: rpmAx(xs),
    y,
    values: y.values.map((yv) => xs.map((xv) => fn(xv, yv))),
  };
}

function map1D(id: string, label: string, unit: string, description: string, xs: number[], fn: (x: number) => number): Map1D {
  return { kind: '1d', id, label, unit, description, x: rpmAx(xs), values: xs.map(fn) };
}

export function createStockCalibration(p: EngineProfile): Calibration {
  const c = engineConstants(p);
  const rpms = rpmAxis(p);
  const fullLoad = new Map(rpms.map((r) => [r, stockFullLoadFuel(p, r)]));

  return {
    id: `${p.id}:stock`,
    name: `${p.code} stock`,
    engineId: p.id,
    stock: true,
    maps: {
      injectionQuantity: map2D(
        'injectionQuantity',
        'Injection Quantity',
        'mg/stroke',
        'Driver-demand fuel per injection, from engine speed and accelerator pedal position.',
        rpms,
        { label: 'Pedal position', unit: '%', values: PEDAL_AXIS },
        (rpm, pedal) => round((fullLoad.get(rpm) ?? 0) * (pedal / 100) ** 1.15, 0.1),
      ),
      boostTarget: map2D(
        'boostTarget',
        'Boost Target',
        'bar',
        'Requested intake-manifold boost pressure (gauge) for each speed and fuel quantity.',
        rpms,
        fuelAx,
        (rpm, f) => round(stockBoostTarget(rpm, f, c), 0.01),
      ),
      injectionTiming: map2D(
        'injectionTiming',
        'Injection Timing',
        '°BTDC',
        'Start of main injection, in crank degrees before top dead centre.',
        rpms,
        fuelAx,
        (rpm, f) => round(stockTiming(rpm, f), 0.1),
      ),
      railPressure: map2D(
        'railPressure',
        'Rail Pressure',
        'bar',
        'Target common-rail fuel pressure for each speed and fuel quantity.',
        rpms,
        fuelAx,
        (rpm, f) => round(optimalRailBar(rpm, f, c), 10),
      ),
      torqueLimiter: map1D(
        'torqueLimiter',
        'Torque Limiter',
        'N·m',
        'Maximum brake torque the ECU allows at each engine speed, protecting the driveline.',
        rpms,
        (rpm) => round(torqueAt(p, Math.min(rpm, p.limits.redlineRpm)) * TORQUE_LIMIT_MARGIN, 1),
      ),
      smokeLimiter: map1D(
        'smokeLimiter',
        'Smoke Limiter',
        'λ min',
        'Minimum lambda (air ÷ stoichiometric air) allowed. Fuel is capped to the available air mass.',
        rpms,
        (rpm) => round(stockLambdaMin(rpm, c), 0.01),
      ),
    },
  };
}
