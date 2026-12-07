/**
 * Plain-language descriptions for the Virtual Dyno. Every figure the dyno
 * produces is a simulated estimate.
 */
import type { CorrectionStandard, DrivetrainSpec, DrumSpec, DynoAmbient, DynoTestType } from '@/torquelab/engine/dyno/types';
import type { PowerBasis } from '@/torquelab/engine/dyno/compare';
import { DYNO_LIMITS } from '@/torquelab/engine/dyno/config';
import { METRIC, type Units } from '@/torquelab/lib/units';

export const TEST_TYPE_INFO: Record<DynoTestType, { label: string; short: string; beginner: string; advanced: string }> = {
  ramp: {
    label: 'Inertia ramp',
    short: 'Full throttle against a heavy drum, low speed to high',
    beginner:
      'The engine accelerates a heavy roller at full throttle, like a car on a chassis dyno. Power is worked out from how quickly the roller speeds up. Turbo lag shows at the start of the pull.',
    advanced:
      'Engine, drivetrain and drum accelerate as one system. The dyno measures drum power (J·α·ω, plus absorber torque if the ramp rate is limited) and back-calculates engine power by adding drivetrain losses and the power absorbed by the vehicle’s own rotating parts.',
  },
  step: {
    label: 'Steady-state step',
    short: 'Hold each speed until everything settles, then measure',
    beginner:
      'The dyno holds the engine at one speed at a time and waits for boost and temperatures to settle before measuring. Slower, but every point is steady.',
    advanced:
      'A speed-controlled absorber holds each speed for the settle time; torque is read at the crankshaft. Wheel figures are estimated from the drivetrain loss model. No inertia effects, no turbo lag.',
  },
};

export const BASIS_INFO: Record<PowerBasis, { label: string; short: string; explain: string }> = {
  rawEngine: {
    label: 'Raw engine',
    short: 'At the crankshaft, in the test-cell air',
    explain: 'Engine power exactly as it was produced on the day — hot or thin air makes it lower.',
  },
  correctedEngine: {
    label: 'Corrected engine',
    short: 'At the crankshaft, scaled to reference air',
    explain: 'Raw engine power scaled to reference air (25 °C, 99 kPa dry) so runs on different days can be compared. A formula, not a measurement.',
  },
  wheel: {
    label: 'Wheel',
    short: 'At the driven wheels, in the test-cell air',
    explain: 'What reaches the road after gearbox, differential and tyre losses. Always lower than engine power.',
  },
};

export const CORRECTION_INFO: Record<CorrectionStandard, { label: string; explain: string }> = {
  iso1585: {
    label: 'ISO 1585 / SAE J1349 (diesel)',
    explain: 'Simplified compression-ignition correction to 25 °C and 99 kPa dry air. Valid while the atmospheric factor stays between 0.93 and 1.07.',
  },
  none: { label: 'None', explain: 'Corrected figures equal raw figures.' },
};

export const AMBIENT_PRESETS: { id: string; name: string; place: string; ambient: DynoAmbient }[] = [
  { id: 'standard', name: 'Standard', place: 'sea level', ambient: { ambientC: 25, ambientPressureBar: 1.01325, humidityPct: 50 } },
  { id: 'hot', name: 'Hot day', place: 'sea level', ambient: { ambientC: 38, ambientPressureBar: 1.005, humidityPct: 40 } },
  { id: 'cold', name: 'Cold day', place: 'sea level', ambient: { ambientC: 2, ambientPressureBar: 1.02, humidityPct: 70 } },
  { id: 'altitude', name: 'Altitude', place: '1,500 m', ambient: { ambientC: 18, ambientPressureBar: 0.845, humidityPct: 40 } },
];

/** "Hot day · 100 °F · sea level" */
export const presetLabel = (p: (typeof AMBIENT_PRESETS)[number], u: Units = METRIC): string =>
  `${p.name} · ${u.format('temperature', p.ambient.ambientC)} · ${p.place}`;

export function ambientLabel(a: DynoAmbient, u: Units = METRIC): string {
  const preset = AMBIENT_PRESETS.find(
    (p) =>
      p.ambient.ambientC === a.ambientC && p.ambient.ambientPressureBar === a.ambientPressureBar && p.ambient.humidityPct === a.humidityPct,
  );
  return preset ? preset.name : `${u.format('temperature', a.ambientC)} · ${u.format('pressure', a.ambientPressureBar, 3)}`;
}

export interface NumberFieldMeta<K extends string> {
  key: K;
  label: string;
  unit: string;
  step: number;
  decimals: number;
  limits: readonly [number, number];
  hint: string;
}

export const DRIVETRAIN_FIELDS: NumberFieldMeta<keyof DrivetrainSpec>[] = [
  { key: 'engineInertiaKgm2', label: 'Engine inertia', unit: 'kg·m²', step: 0.05, decimals: 2, limits: DYNO_LIMITS.engineInertiaKgm2, hint: 'Crankshaft, flywheel and clutch.' },
  { key: 'drivelineInertiaKgm2', label: 'Driveline inertia', unit: 'kg·m²', step: 0.2, decimals: 1, limits: DYNO_LIMITS.drivelineInertiaKgm2, hint: 'Driven wheels, tyres, axles and differential, at wheel speed.' },
  { key: 'gearRatio', label: 'Test gear ratio', unit: ':1', step: 0.05, decimals: 2, limits: DYNO_LIMITS.gearRatio, hint: 'Dyno pulls are usually done in the gear closest to 1:1.' },
  { key: 'finalDrive', label: 'Final drive', unit: ':1', step: 0.05, decimals: 2, limits: DYNO_LIMITS.finalDrive, hint: 'Differential ratio.' },
  { key: 'tyreRadiusM', label: 'Tyre radius', unit: 'm', step: 0.005, decimals: 3, limits: DYNO_LIMITS.tyreRadiusM, hint: 'Dynamic rolling radius of the driven tyres.' },
  { key: 'fixedLossNm', label: 'Fixed drag', unit: 'N·m', step: 0.5, decimals: 1, limits: DYNO_LIMITS.fixedLossNm, hint: 'Seals, bearings and oil churn, at the crank.' },
  { key: 'speedLossNmPer1000', label: 'Speed drag', unit: 'N·m/1000 rpm', step: 0.5, decimals: 1, limits: DYNO_LIMITS.speedLossNmPer1000, hint: 'Drag that rises with speed.' },
  { key: 'loadLossPct', label: 'Gear-mesh & tyre loss', unit: '%', step: 0.5, decimals: 1, limits: DYNO_LIMITS.loadLossPct, hint: 'Share of transmitted torque lost in gears and tyres.' },
];

export const DRUM_FIELDS: NumberFieldMeta<keyof DrumSpec>[] = [
  { key: 'inertiaKgm2', label: 'Drum inertia', unit: 'kg·m²', step: 10, decimals: 0, limits: DYNO_LIMITS.drumInertiaKgm2, hint: 'Heavier drums ramp more slowly.' },
  { key: 'radiusM', label: 'Drum radius', unit: 'm', step: 0.01, decimals: 2, limits: DYNO_LIMITS.drumRadiusM, hint: 'Roller radius.' },
];

export const DYNO_GUIDE: { title: string; body: string }[] = [
  {
    title: 'Why three power figures?',
    body: 'Raw engine power is what the engine made in today’s air. Corrected power scales that to standard air so different days can be compared. Wheel power is what is left after the gearbox, differential and tyres.',
  },
  {
    title: 'Why does a ramp read lower at the wheels?',
    body: 'While the car accelerates the drum, some power goes into spinning up the engine, wheels and axles themselves. A step test holds speed, so nothing is being accelerated.',
  },
  {
    title: 'When is a comparison fair?',
    body: 'Only when everything except the calibration is the same: test type, pedal, air, drivetrain and drum. The dyno warns you about every difference.',
  },
];
