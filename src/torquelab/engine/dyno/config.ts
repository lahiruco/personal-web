/**
 * Default dyno set-up. The drivetrain and drum values describe a typical
 * front-wheel-drive passenger car on a roller dyno — educational
 * assumptions, not measurements of any particular vehicle or dyno.
 */
import type { EngineProfile } from '@/torquelab/types';
import { STANDARD_ENVIRONMENT } from '../simulation/physics';
import type { DrivetrainSpec, DrumSpec, DynoAmbient, DynoConfig, NoiseConfig } from './types';

export const DEFAULT_DRIVETRAIN: DrivetrainSpec = {
  engineInertiaKgm2: 0.25,
  drivelineInertiaKgm2: 2.4,
  gearRatio: 1.0,
  finalDrive: 3.65,
  tyreRadiusM: 0.32,
  fixedLossNm: 6,
  speedLossNmPer1000: 2,
  loadLossPct: 7,
};

export const DEFAULT_DRUM: DrumSpec = { inertiaKgm2: 330, radiusM: 0.61 };

export const DEFAULT_NOISE: NoiseConfig = { enabled: false, seed: 1, torquePct: 0.6, speedRpm: 3 };

export const DEFAULT_AMBIENT: DynoAmbient = { ...STANDARD_ENVIRONMENT, humidityPct: 50 };

/** Sensible limits for every editable number (UI and normalisation share these). */
export const DYNO_LIMITS = {
  pedalPct: [10, 100],
  stepRpm: [100, 1000],
  settleS: [2, 15],
  binRpm: [50, 250],
  rampLimitRpmS: [50, 2000],
  ambientC: [-20, 50],
  ambientPressureBar: [0.6, 1.1],
  humidityPct: [0, 100],
  engineInertiaKgm2: [0.05, 2],
  drivelineInertiaKgm2: [0, 20],
  gearRatio: [0.5, 4],
  finalDrive: [2, 6],
  tyreRadiusM: [0.2, 0.5],
  fixedLossNm: [0, 40],
  speedLossNmPer1000: [0, 20],
  loadLossPct: [0, 30],
  drumInertiaKgm2: [20, 2000],
  drumRadiusM: [0.2, 1.2],
  noiseTorquePct: [0, 5],
  noiseSpeedRpm: [0, 50],
} as const satisfies Record<string, readonly [number, number]>;

export function defaultDynoConfig(p: EngineProfile): DynoConfig {
  return {
    testType: 'ramp',
    pedalPct: 100,
    startRpm: Math.max(1000, Math.ceil((p.limits.idleRpm + 200) / 250) * 250),
    // Stop short of the rev limiter, which starts cutting fuel just below redline.
    endRpm: p.limits.redlineRpm - 100,
    stepRpm: 250,
    settleS: 6,
    binRpm: 100,
    rampLimitRpmS: null,
    ambient: { ...DEFAULT_AMBIENT },
    correction: 'iso1585',
    drivetrain: { ...DEFAULT_DRIVETRAIN },
    drum: { ...DEFAULT_DRUM },
    noise: { ...DEFAULT_NOISE },
  };
}

const clamp = (v: number, [lo, hi]: readonly [number, number]) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/** Clamps every field to a usable range for this engine. Returns a new object. */
export function normaliseDynoConfig(p: EngineProfile, c: DynoConfig): DynoConfig {
  const L = DYNO_LIMITS;
  const lo = p.limits.idleRpm + 100;
  const hi = p.limits.redlineRpm;
  const endRpm = Math.round(Math.min(hi, Math.max(lo + 500, c.endRpm)));
  const startRpm = Math.round(Math.max(lo, Math.min(endRpm - 500, c.startRpm)));
  const d = c.drivetrain;
  return {
    ...c,
    pedalPct: clamp(c.pedalPct, L.pedalPct),
    startRpm,
    endRpm,
    stepRpm: clamp(c.stepRpm, L.stepRpm),
    settleS: clamp(c.settleS, L.settleS),
    binRpm: clamp(c.binRpm, L.binRpm),
    rampLimitRpmS: c.rampLimitRpmS === null ? null : clamp(c.rampLimitRpmS, L.rampLimitRpmS),
    ambient: {
      ambientC: clamp(c.ambient.ambientC, L.ambientC),
      ambientPressureBar: clamp(c.ambient.ambientPressureBar, L.ambientPressureBar),
      humidityPct: clamp(c.ambient.humidityPct, L.humidityPct),
    },
    drivetrain: {
      engineInertiaKgm2: clamp(d.engineInertiaKgm2, L.engineInertiaKgm2),
      drivelineInertiaKgm2: clamp(d.drivelineInertiaKgm2, L.drivelineInertiaKgm2),
      gearRatio: clamp(d.gearRatio, L.gearRatio),
      finalDrive: clamp(d.finalDrive, L.finalDrive),
      tyreRadiusM: clamp(d.tyreRadiusM, L.tyreRadiusM),
      fixedLossNm: clamp(d.fixedLossNm, L.fixedLossNm),
      speedLossNmPer1000: clamp(d.speedLossNmPer1000, L.speedLossNmPer1000),
      loadLossPct: clamp(d.loadLossPct, L.loadLossPct),
    },
    drum: { inertiaKgm2: clamp(c.drum.inertiaKgm2, L.drumInertiaKgm2), radiusM: clamp(c.drum.radiusM, L.drumRadiusM) },
    noise: {
      enabled: !!c.noise.enabled,
      seed: Math.trunc(Number.isFinite(c.noise.seed) ? c.noise.seed : 1) >>> 0,
      torquePct: clamp(c.noise.torquePct, L.noiseTorquePct),
      speedRpm: clamp(c.noise.speedRpm, L.noiseSpeedRpm),
    },
  };
}

/**
 * A full configuration from a possibly partial or outdated saved one:
 * missing fields take the engine's defaults, then everything is clamped.
 */
export function resolveDynoConfig(p: EngineProfile, saved?: Partial<DynoConfig> | null): DynoConfig {
  const d = defaultDynoConfig(p);
  if (!saved || typeof saved !== 'object') return d;
  return normaliseDynoConfig(p, {
    ...d,
    ...saved,
    testType: saved.testType === 'step' ? 'step' : 'ramp',
    correction: saved.correction === 'none' ? 'none' : 'iso1585',
    rampLimitRpmS: typeof saved.rampLimitRpmS === 'number' ? saved.rampLimitRpmS : null,
    ambient: { ...d.ambient, ...saved.ambient },
    drivetrain: { ...d.drivetrain, ...saved.drivetrain },
    drum: { ...d.drum, ...saved.drum },
    noise: { ...d.noise, ...saved.noise },
  });
}

/** Speeds held in a step test. */
export function stepTestRpms(c: DynoConfig): number[] {
  const out: number[] = [];
  for (let r = c.startRpm; r <= c.endRpm + 1e-6; r += c.stepRpm) out.push(Math.round(r));
  if (out[out.length - 1] !== c.endRpm) out.push(c.endRpm);
  return out;
}
