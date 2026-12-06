/**
 * Headline figures for a dyno run and which constraint shaped each part of
 * the curve.
 */
import type { ConstraintId, Restriction } from '../simulation/types';
import type { DynoPoint, DynoSummary, DynoSummaryFigures, LimiterSegment, PowerReading } from './types';

/** Indirect constraints (no torque cut of their own) that still explain a shortfall, in priority order. */
const INDIRECT: ConstraintId[] = ['turboLag', 'turboCapacity', 'railCapacity'];
/** Smaller torque cuts than this are treated as noise, N·m */
const MIN_CUT_NM = 1;

/** The constraint most responsible for the shortfall at one point, if any. */
export function dominantLimiter(restrictions: Restriction[]): ConstraintId | null {
  const direct = restrictions.filter((r) => r.torqueCutNm >= MIN_CUT_NM).sort((a, b) => b.torqueCutNm - a.torqueCutNm)[0];
  if (direct) return direct.id;
  for (const id of INDIRECT) if (restrictions.some((r) => r.id === id)) return id;
  return null;
}

export function figuresOf(points: DynoPoint[], pick: (p: DynoPoint) => PowerReading): DynoSummaryFigures {
  if (points.length === 0) {
    return { peakTorqueNm: 0, peakTorqueRpm: 0, peakPowerKw: 0, peakPowerRpm: 0, torqueBand: [0, 0], meanPowerKw: 0 };
  }
  let iT = 0;
  let iP = 0;
  points.forEach((p, i) => {
    if (pick(p).torqueNm > pick(points[iT]).torqueNm) iT = i;
    if (pick(p).powerKw > pick(points[iP]).powerKw) iP = i;
  });
  // Torque band: the contiguous range around peak torque at ≥ 90% of it.
  const threshold = 0.9 * pick(points[iT]).torqueNm;
  let a = iT;
  let b = iT;
  while (a > 0 && pick(points[a - 1]).torqueNm >= threshold) a--;
  while (b < points.length - 1 && pick(points[b + 1]).torqueNm >= threshold) b++;
  // Mean power over the speed range (trapezoidal area ÷ width).
  let area = 0;
  for (let i = 1; i < points.length; i++) {
    area += ((pick(points[i]).powerKw + pick(points[i - 1]).powerKw) / 2) * (points[i].rpm - points[i - 1].rpm);
  }
  const width = points[points.length - 1].rpm - points[0].rpm;
  return {
    peakTorqueNm: pick(points[iT]).torqueNm,
    peakTorqueRpm: points[iT].rpm,
    peakPowerKw: pick(points[iP]).powerKw,
    peakPowerRpm: points[iP].rpm,
    torqueBand: [points[a].rpm, points[b].rpm],
    meanPowerKw: width > 0 ? area / width : pick(points[0]).powerKw,
  };
}

export function limiterSegments(points: DynoPoint[]): LimiterSegment[] {
  const out: LimiterSegment[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && last.limiter === p.limiter) last.to = p.rpm;
    else out.push({ from: p.rpm, to: p.rpm, limiter: p.limiter });
  }
  return out;
}

export function summariseDyno(points: DynoPoint[]): DynoSummary {
  return {
    rawEngine: figuresOf(points, (p) => p.rawEngine),
    correctedEngine: figuresOf(points, (p) => p.correctedEngine),
    wheel: figuresOf(points, (p) => p.wheel),
    maxEgtC: points.length ? Math.max(...points.map((p) => p.egtC)) : 0,
    maxSmokePct: points.length ? Math.max(...points.map((p) => p.smokePct)) : 0,
    limiterSegments: limiterSegments(points),
  };
}
