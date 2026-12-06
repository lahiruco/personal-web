/**
 * CSV export of a dyno run. Pure: returns text; the caller decides how to
 * offer it as a download.
 */
import type { DynoRunResult } from '@/torquelab/engine/dyno/types';

const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const n = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : '');

export function dynoRunCsv(name: string, r: DynoRunResult): string {
  const c = r.config;
  const meta: [string, string][] = [
    ['TorqueLab virtual dyno run', name],
    ['Note', 'Simulated estimate from an educational model. Not a measurement of any real engine.'],
    ['Engine', r.engine.code],
    ['Calibration', r.calibration.name],
    ['Test type', c.testType],
    ['Pedal %', String(c.pedalPct)],
    ['Ambient °C / bar / RH %', `${c.ambient.ambientC} / ${c.ambient.ambientPressureBar} / ${c.ambient.humidityPct}`],
    ['Correction', c.correction],
    ['Engine figures', r.basis.engine],
    ['Wheel figures', r.basis.wheel],
    ['Measurement noise', c.noise.enabled ? `on, ${c.noise.torquePct}% torque, ${c.noise.speedRpm} rpm, seed ${c.noise.seed}` : 'off'],
  ];
  const header = [
    'rpm',
    'raw_engine_torque_nm', 'raw_engine_power_kw',
    'corrected_engine_torque_nm', 'corrected_engine_power_kw',
    'wheel_torque_nm_at_engine_speed', 'wheel_power_kw',
    'correction_factor', 'drivetrain_loss_kw', 'inertia_power_kw', 'accel_rpm_s',
    'boost_bar', 'egt_c', 'lambda', 'smoke_pct', 'fuel_mg', 'limiter',
  ];
  const rows = r.points.map((p) =>
    [
      n(p.rpm, 0),
      n(p.rawEngine.torqueNm, 1), n(p.rawEngine.powerKw, 2),
      n(p.correctedEngine.torqueNm, 1), n(p.correctedEngine.powerKw, 2),
      n(p.wheel.torqueNm, 1), n(p.wheel.powerKw, 2),
      n(p.correctionFactor, 4), n(p.drivetrainLossKw, 2), n(p.inertiaPowerKw, 2), n(p.accelRpmS, 0),
      n(p.boostBar, 3), n(p.egtC, 0), n(p.lambda, 3), n(p.smokePct, 1), n(p.fuelMg, 2), p.limiter ?? '',
    ].join(','),
  );
  return [...meta.map(([k, v]) => `${q(k)},${q(v)}`), '', header.join(','), ...rows].join('\n') + '\n';
}

export function csvFileName(name: string): string {
  return `torquelab-dyno-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'run'}.csv`;
}
