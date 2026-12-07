/**
 * Comparing two dyno runs. A difference between two curves is only a
 * calibration effect if everything else about the two tests was the same —
 * so every difference in test conditions is reported alongside the result.
 */
import type { DrivetrainSpec, DynoPoint, DynoRunResult, PowerReading } from './types';

export type PowerBasis = 'rawEngine' | 'correctedEngine' | 'wheel';

export const POWER_BASIS_LABEL: Record<PowerBasis, string> = {
  rawEngine: 'Raw engine power',
  correctedEngine: 'Corrected engine power',
  wheel: 'Wheel power',
};

/** `warning`: the difference can change the result on its own. `info`: worth knowing, but the comparison still holds. */
export type ConditionSeverity = 'warning' | 'info';

export interface ConditionDifference {
  id: string;
  label: string;
  a: string;
  b: string;
  severity: ConditionSeverity;
  explain: string;
}

/** Tolerances below which two conditions count as the same */
export const SAME = {
  ambientC: 1,
  pressureBar: 0.005,
  humidityPct: 10,
  /** Corrected figures stay comparable while the mean correction factors differ by at most this */
  correctionGap: 0.015,
} as const;

/** Mean correction factor across a run's points. */
export function meanCf(r: DynoRunResult): number {
  return r.points.length ? r.points.reduce((a, p) => a + p.correctionFactor, 0) / r.points.length : 1;
}

const f = (v: number, d = 0) => v.toFixed(d);
const pct = (v: number) => `${f(v)}%`;
const DRIVETRAIN_LABEL: Record<keyof DrivetrainSpec, string> = {
  engineInertiaKgm2: 'engine inertia',
  drivelineInertiaKgm2: 'driveline inertia',
  gearRatio: 'gear ratio',
  finalDrive: 'final drive',
  tyreRadiusM: 'tyre radius',
  fixedLossNm: 'fixed drag',
  speedLossNmPer1000: 'speed drag',
  loadLossPct: 'gear-mesh loss',
};

/** Every way in which the two tests were not run under the same conditions. */
export function conditionDifferences(a: DynoRunResult, b: DynoRunResult, basis: PowerBasis = 'correctedEngine'): ConditionDifference[] {
  const out: ConditionDifference[] = [];
  const A = a.config;
  const B = b.config;
  const add = (d: ConditionDifference) => out.push(d);

  if (a.engine.id !== b.engine.id) {
    add({ id: 'engine', label: 'Engine', a: a.engine.code, b: b.engine.code, severity: 'warning', explain: 'Different engines were tested. The difference is not a calibration effect.' });
  } else if (a.engine.specFingerprint !== b.engine.specFingerprint) {
    add({ id: 'engineSpec', label: 'Engine specification', a: 'as run A', b: 'changed', severity: 'warning', explain: 'The engine specification changed between the runs (Virtual Garage edit). Part of the difference may come from the specification, not the calibration.' });
  }
  if (A.testType !== B.testType) {
    add({ id: 'testType', label: 'Test type', a: A.testType, b: B.testType, severity: 'warning', explain: 'A step test measures settled conditions; a ramp test includes turbo lag, temperatures that have not settled and the power spent accelerating rotating parts. They give different curves for the same calibration.' });
  }
  if (A.pedalPct !== B.pedalPct) {
    add({ id: 'pedal', label: 'Pedal position', a: pct(A.pedalPct), b: pct(B.pedalPct), severity: 'warning', explain: 'A different pedal position asks the calibration for a different amount of fuel.' });
  }
  if (A.correction !== B.correction) {
    add({ id: 'correction', label: 'Correction standard', a: A.correction, b: B.correction, severity: basis === 'correctedEngine' ? 'warning' : 'info', explain: 'Corrected figures were scaled differently. Compare raw figures, or use the same correction for both.' });
  }

  // Ambient air.
  const airDiffers =
    Math.abs(A.ambient.ambientC - B.ambient.ambientC) >= SAME.ambientC ||
    Math.abs(A.ambient.ambientPressureBar - B.ambient.ambientPressureBar) >= SAME.pressureBar ||
    Math.abs(A.ambient.humidityPct - B.ambient.humidityPct) >= SAME.humidityPct;
  if (airDiffers) {
    const corrected = basis === 'correctedEngine' && A.correction !== 'none' && B.correction !== 'none';
    // Correction is reliable for small adjustments. When it has to do a lot of work the
    // comparison leans on the formula — and the formula assumes output follows air density,
    // which is not true while an ECU limiter (torque, EGT) is holding the engine back.
    const cfGap = Math.abs(meanCf(a) - meanCf(b));
    const severity: ConditionSeverity = corrected && cfGap <= SAME.correctionGap ? 'info' : 'warning';
    add({
      id: 'ambient',
      label: 'Test-cell air',
      a: `${f(A.ambient.ambientC)} °C, ${f(A.ambient.ambientPressureBar, 3)} bar, ${f(A.ambient.humidityPct)}% RH`,
      b: `${f(B.ambient.ambientC)} °C, ${f(B.ambient.ambientPressureBar, 3)} bar, ${f(B.ambient.humidityPct)}% RH`,
      severity,
      explain: !corrected
        ? 'Air temperature, pressure and humidity change how much oxygen reaches the cylinders. Uncorrected and wheel figures include that effect.'
        : severity === 'info'
          ? 'The correction between these runs is small, so corrected figures are comparable. It does not model how boost control, smoke and EGT protection respond to the actual air.'
          : `The correction factors differ by ${f(cfGap * 100, 1)}%. Correction assumes output follows air density; while an ECU limiter (torque limiter, EGT protection) holds the engine back, real output barely changes with the air, so correction overstates the difference. Test back-to-back in the same conditions.`,
    });
  }

  // Drivetrain and drum.
  const dtKeys = (Object.keys(DRIVETRAIN_LABEL) as (keyof DrivetrainSpec)[]).filter((k) => A.drivetrain[k] !== B.drivetrain[k]);
  if (dtKeys.length) {
    const engineMeasured = a.basis.engine === 'measured' && b.basis.engine === 'measured';
    add({
      id: 'drivetrain',
      label: 'Drivetrain settings',
      a: dtKeys.map((k) => `${DRIVETRAIN_LABEL[k]} ${A.drivetrain[k]}`).join(', '),
      b: dtKeys.map((k) => `${DRIVETRAIN_LABEL[k]} ${B.drivetrain[k]}`).join(', '),
      severity: basis === 'wheel' || !engineMeasured ? 'warning' : 'info',
      explain: engineMeasured
        ? 'Both runs measured engine torque directly, so engine figures are unaffected — but the wheel estimates use different loss assumptions.'
        : 'Wheel power and back-calculated engine power both depend on the drivetrain losses and inertia. Different settings change the figures even with the same engine output.',
    });
  }
  const ramp = A.testType === 'ramp' || B.testType === 'ramp';
  if (ramp && (A.drum.inertiaKgm2 !== B.drum.inertiaKgm2 || A.drum.radiusM !== B.drum.radiusM)) {
    add({ id: 'drum', label: 'Drum', a: `${A.drum.inertiaKgm2} kg·m², r ${A.drum.radiusM} m`, b: `${B.drum.inertiaKgm2} kg·m², r ${B.drum.radiusM} m`, severity: 'warning', explain: 'A different drum changes how fast the engine accelerates, which changes turbo lag and the power absorbed by rotating parts.' });
  }
  if (ramp && A.rampLimitRpmS !== B.rampLimitRpmS) {
    const v = (x: number | null) => (x === null ? 'pure inertia' : `${x} rpm/s`);
    add({ id: 'rampLimit', label: 'Ramp-rate absorber', a: v(A.rampLimitRpmS), b: v(B.rampLimitRpmS), severity: 'warning', explain: 'A different ramp rate changes transient effects (turbo lag, EGT rise) and the power absorbed by rotating parts.' });
  }

  // Speed range and resolution.
  if (A.startRpm !== B.startRpm || A.endRpm !== B.endRpm) {
    add({ id: 'range', label: 'Speed range', a: `${A.startRpm}–${A.endRpm} rpm`, b: `${B.startRpm}–${B.endRpm} rpm`, severity: 'info', explain: 'Only the overlapping speed range is compared. Peak figures may lie outside it.' });
  }
  if (A.testType === 'step' && B.testType === 'step' && (A.stepRpm !== B.stepRpm || A.settleS !== B.settleS)) {
    add({ id: 'stepping', label: 'Step spacing / settle time', a: `${A.stepRpm} rpm, ${A.settleS} s`, b: `${B.stepRpm} rpm, ${B.settleS} s`, severity: 'info', explain: 'Shorter settling can leave boost and temperatures short of steady state; wider spacing can miss the true peak.' });
  }
  if (A.testType === 'ramp' && B.testType === 'ramp' && A.binRpm !== B.binRpm) {
    add({ id: 'bins', label: 'Averaging bins', a: `${A.binRpm} rpm`, b: `${B.binRpm} rpm`, severity: 'info', explain: 'Wider bins smooth the curve and can lower sharp peaks slightly.' });
  }

  // Noise.
  if (A.noise.enabled || B.noise.enabled) {
    const sigma = Math.max(A.noise.enabled ? A.noise.torquePct : 0, B.noise.enabled ? B.noise.torquePct : 0);
    add({
      id: 'noise',
      label: 'Measurement noise',
      a: A.noise.enabled ? `on, ±${A.noise.torquePct}% (seed ${A.noise.seed})` : 'off',
      b: B.noise.enabled ? `on, ±${B.noise.torquePct}% (seed ${B.noise.seed})` : 'off',
      severity: 'info',
      explain: `Readings include simulated sensor noise. Differences smaller than about ${f(2 * sigma, 1)}% at a single point are within the noise.`,
    });
  }
  return out.sort((x, y) => (x.severity === y.severity ? 0 : x.severity === 'warning' ? -1 : 1));
}

export interface RunComparisonPoint {
  rpm: number;
  a: PowerReading;
  b: PowerReading;
  deltaKw: number;
  deltaNm: number;
}

export interface RunComparison {
  basis: PowerBasis;
  differences: ConditionDifference[];
  /** True when no difference could change the result on its own */
  fair: boolean;
  /** Overlapping speed range */
  range: [number, number] | null;
  points: RunComparisonPoint[];
  peakPower: { a: number; b: number; deltaKw: number; deltaPct: number };
  peakTorque: { a: number; b: number; deltaNm: number; deltaPct: number };
}

/** Linear interpolation of a reading between dyno points (display only). */
function readingAt(points: DynoPoint[], pick: (p: DynoPoint) => PowerReading, rpm: number): PowerReading | null {
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    if (rpm >= p0.rpm - 1e-6 && rpm <= p1.rpm + 1e-6) {
      const t = p1.rpm === p0.rpm ? 0 : (rpm - p0.rpm) / (p1.rpm - p0.rpm);
      const a = pick(p0);
      const b = pick(p1);
      return { torqueNm: a.torqueNm + (b.torqueNm - a.torqueNm) * t, powerKw: a.powerKw + (b.powerKw - a.powerKw) * t };
    }
  }
  return null;
}

const change = (a: number, b: number) => ({ a, b, delta: b - a, pct: a !== 0 ? ((b - a) / a) * 100 : 0 });

/** Run B relative to run A on one power basis, over the speeds both runs covered. */
export function compareRuns(a: DynoRunResult, b: DynoRunResult, basis: PowerBasis = 'correctedEngine'): RunComparison {
  const differences = conditionDifferences(a, b, basis);
  const pick = (p: DynoPoint) => p[basis];
  const lo = Math.max(a.points[0]?.rpm ?? Infinity, b.points[0]?.rpm ?? Infinity);
  const hi = Math.min(a.points[a.points.length - 1]?.rpm ?? -Infinity, b.points[b.points.length - 1]?.rpm ?? -Infinity);
  const points: RunComparisonPoint[] = [];
  if (lo <= hi) {
    for (const pa of a.points) {
      if (pa.rpm < lo || pa.rpm > hi) continue;
      const rb = readingAt(b.points, pick, pa.rpm);
      if (!rb) continue;
      const ra = pick(pa);
      points.push({ rpm: pa.rpm, a: ra, b: rb, deltaKw: rb.powerKw - ra.powerKw, deltaNm: rb.torqueNm - ra.torqueNm });
    }
  }
  const pp = change(a.summary[basis].peakPowerKw, b.summary[basis].peakPowerKw);
  const pt = change(a.summary[basis].peakTorqueNm, b.summary[basis].peakTorqueNm);
  return {
    basis,
    differences,
    fair: differences.every((d) => d.severity !== 'warning'),
    range: lo <= hi ? [lo, hi] : null,
    points,
    peakPower: { a: pp.a, b: pp.b, deltaKw: pp.delta, deltaPct: pp.pct },
    peakTorque: { a: pt.a, b: pt.b, deltaNm: pt.delta, deltaPct: pt.pct },
  };
}
