/**
 * CSV export of a dyno run. Pure: returns text; the caller decides how to
 * offer it as a download.
 */
import type { DynoRunResult } from '@/torquelab/engine/dyno/types';
import { convert, type Quantity, type UnitSystem } from './units';

const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const n = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : '');

/** Column-name suffix per unit, so a file always says what it holds. */
const SUFFIX: Record<UnitSystem, Record<'power' | 'torque' | 'pressure' | 'temperature', string>> = {
  metric: { power: 'kw', torque: 'nm', pressure: 'bar', temperature: 'c' },
  imperial: { power: 'hp', torque: 'lbft', pressure: 'psi', temperature: 'f' },
};

export function dynoRunCsv(name: string, r: DynoRunResult, units: UnitSystem = 'metric'): string {
  const c = r.config;
  const x = SUFFIX[units];
  const v = (q: Quantity, value: number, d: number) => n(convert(q, value, units), d);
  const meta: [string, string][] = [
    ['TorqueLab virtual dyno run', name],
    ['Note', 'Simulated estimate from an educational model. Not a measurement of any real engine.'],
    ['Engine', r.engine.code],
    ['Calibration', r.calibration.name],
    ['Test type', c.testType],
    ['Units', units],
    ['Pedal %', String(c.pedalPct)],
    ['Ambient °C / bar / RH %', `${c.ambient.ambientC} / ${c.ambient.ambientPressureBar} / ${c.ambient.humidityPct}`],
    ['Correction', c.correction],
    ['Engine figures', r.basis.engine],
    ['Wheel figures', r.basis.wheel],
    ['Measurement noise', c.noise.enabled ? `on, ${c.noise.torquePct}% torque, ${c.noise.speedRpm} rpm, seed ${c.noise.seed}` : 'off'],
  ];
  const header = [
    'rpm',
    `raw_engine_torque_${x.torque}`, `raw_engine_power_${x.power}`,
    `corrected_engine_torque_${x.torque}`, `corrected_engine_power_${x.power}`,
    `wheel_torque_${x.torque}_at_engine_speed`, `wheel_power_${x.power}`,
    'correction_factor', `drivetrain_loss_${x.power}`, `inertia_power_${x.power}`, 'accel_rpm_s',
    `boost_${x.pressure}`, `egt_${x.temperature}`, 'lambda', 'smoke_pct', 'fuel_mg', 'limiter',
  ];
  const rows = r.points.map((p) =>
    [
      n(p.rpm, 0),
      v('torque', p.rawEngine.torqueNm, 1), v('power', p.rawEngine.powerKw, 2),
      v('torque', p.correctedEngine.torqueNm, 1), v('power', p.correctedEngine.powerKw, 2),
      v('torque', p.wheel.torqueNm, 1), v('power', p.wheel.powerKw, 2),
      n(p.correctionFactor, 4), v('power', p.drivetrainLossKw, 2), v('power', p.inertiaPowerKw, 2), n(p.accelRpmS, 0),
      v('pressure', p.boostBar, units === 'metric' ? 3 : 2), v('temperature', p.egtC, 0), n(p.lambda, 3), n(p.smokePct, 1), n(p.fuelMg, 2), p.limiter ?? '',
    ].join(','),
  );
  return [...meta.map(([k, v]) => `${q(k)},${q(v)}`), '', header.join(','), ...rows].join('\n') + '\n';
}

export function csvFileName(name: string): string {
  return `torquelab-dyno-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'run'}.csv`;
}
