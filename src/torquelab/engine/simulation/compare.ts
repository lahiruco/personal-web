/**
 * Stock-versus-modified comparison. Both calibrations run through the same
 * engine model, at the same engine speeds, pedal position, ambient air and
 * warm-up sequence — the only difference between the two runs is the
 * calibration itself.
 */
import type { Calibration, EngineProfile, MapId } from '@/torquelab/types';
import { lookupCells1D, lookupCells2D } from '../calibration/interpolate';
import { MAP_IDS, dims } from '../calibration/mapOps';
import { createEngineModel } from './model';
import { STANDARD_ENVIRONMENT, type Environment } from './physics';
import { SWEEP_SETTLE_S, SWEEP_WARMUP_S, fullLoadSweep, type SweepPoint } from './sweep';

export interface TestConditions {
  /** Accelerator pedal position held for the whole test, % */
  pedalPct: number;
  /** Engine speeds the dyno holds, rpm */
  rpms: number[];
  environment: Environment;
}

/** What both runs had in common — shown alongside results. */
export interface AppliedConditions extends TestConditions {
  /** Engine held at each speed for this long before measuring, s */
  settleS: number;
  warmupS: number;
  load: 'dyno';
}

export function testRpms(p: EngineProfile, step = 250): number[] {
  const out: number[] = [];
  const from = Math.max(1000, Math.ceil(p.limits.idleRpm / step) * step);
  for (let r = from; r <= p.limits.redlineRpm; r += step) out.push(r);
  return out;
}

export function defaultTestConditions(p: EngineProfile): TestConditions {
  return { pedalPct: 100, rpms: testRpms(p), environment: { ...STANDARD_ENVIRONMENT } };
}

export interface ComparisonPoint {
  rpm: number;
  stock: SweepPoint;
  modified: SweepPoint;
}

export interface RunSummary {
  peakTorqueNm: number;
  peakTorqueRpm: number;
  peakPowerKw: number;
  peakPowerRpm: number;
  maxEgtC: number;
  maxSmokePct: number;
  maxMechanicalStress: number;
  maxTurboStress: number;
}

export interface CalibrationComparison {
  conditions: AppliedConditions;
  points: ComparisonPoint[];
  stock: RunSummary;
  modified: RunSummary;
  /** used[mapId][row][col]: the cell was read by either run */
  used: Record<MapId, boolean[][]>;
}

export function summarise(points: SweepPoint[]): RunSummary {
  const peakT = points.reduce((a, b) => (b.torqueNm > a.torqueNm ? b : a), points[0]);
  const peakP = points.reduce((a, b) => (b.powerKw > a.powerKw ? b : a), points[0]);
  return {
    peakTorqueNm: peakT?.torqueNm ?? 0,
    peakTorqueRpm: peakT?.rpm ?? 0,
    peakPowerKw: peakP?.powerKw ?? 0,
    peakPowerRpm: peakP?.rpm ?? 0,
    maxEgtC: Math.max(...points.map((p) => p.egtC)),
    maxSmokePct: Math.max(...points.map((p) => p.smokePct)),
    maxMechanicalStress: Math.max(...points.map((p) => p.stress.mechanical)),
    maxTurboStress: Math.max(...points.map((p) => p.stress.turbo)),
  };
}

/** Mark the map cells each operating point reads. */
function markUsage(cal: Calibration, points: SweepPoint[], pedalPct: number, used: Record<MapId, boolean[][]>) {
  const m = cal.maps;
  const mark = (id: MapId, cells: { col: number; row: number }[]) => cells.forEach(({ col, row }) => (used[id][row][col] = true));
  for (const p of points) {
    mark('injectionQuantity', lookupCells2D(m.injectionQuantity, p.rpm, pedalPct));
    mark('boostTarget', lookupCells2D(m.boostTarget, p.rpm, p.fuelMg));
    mark('injectionTiming', lookupCells2D(m.injectionTiming, p.rpm, p.fuelMg));
    mark('railPressure', lookupCells2D(m.railPressure, p.rpm, p.fuelMg));
    mark('torqueLimiter', lookupCells1D(m.torqueLimiter, p.rpm));
    mark('smokeLimiter', lookupCells1D(m.smokeLimiter, p.rpm));
  }
}

export function compareCalibrations(
  p: EngineProfile,
  reference: Calibration,
  candidate: Calibration,
  conditions: TestConditions = defaultTestConditions(p),
): CalibrationComparison {
  // One frozen set of conditions feeds both runs.
  const cond: AppliedConditions = Object.freeze({
    pedalPct: Math.min(100, Math.max(0, conditions.pedalPct)),
    rpms: [...conditions.rpms].sort((a, b) => a - b),
    environment: { ...conditions.environment },
    settleS: SWEEP_SETTLE_S,
    warmupS: SWEEP_WARMUP_S,
    load: 'dyno' as const,
  });
  const run = (cal: Calibration) => fullLoadSweep(createEngineModel(p, cal, cond.environment), cond.rpms, cond.pedalPct / 100);
  const stockPts = run(reference);
  const modPts = run(candidate);

  const used = Object.fromEntries(
    MAP_IDS.map((id) => {
      const { cols, rows } = dims(candidate.maps[id]);
      return [id, Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false))];
    }),
  ) as Record<MapId, boolean[][]>;
  markUsage(reference, stockPts, cond.pedalPct, used);
  markUsage(candidate, modPts, cond.pedalPct, used);

  return {
    conditions: cond,
    points: cond.rpms.map((rpm, i) => ({ rpm, stock: stockPts[i], modified: modPts[i] })),
    stock: summarise(stockPts),
    modified: summarise(modPts),
    used,
  };
}
