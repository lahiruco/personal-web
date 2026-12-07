/**
 * Editable specification fields for the Virtual Garage.
 * Each field carries bounds, units and an educational explanation.
 */
import type { EngineHardwareLimits, EngineProfile } from '@/torquelab/types';
import { hardwareOf } from '@/torquelab/engine/models/hardware';

export type SpecGroupId = 'geometry' | 'induction' | 'fuel' | 'limits' | 'hardware' | 'rated';

export interface NumericSpecField {
  key: string;
  group: SpecGroupId;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
  /** Shown in Beginner mode; Advanced-only fields are hidden there */
  beginner: boolean;
  help: string;
  get: (e: EngineProfile) => number;
  set: (e: EngineProfile, v: number) => EngineProfile;
}

export const SPEC_GROUPS: { id: SpecGroupId; label: string; code: string }[] = [
  { id: 'geometry', label: 'Base Engine', code: 'GEO' },
  { id: 'induction', label: 'Air Path', code: 'AIR' },
  { id: 'fuel', label: 'Fuel System', code: 'FUL' },
  { id: 'limits', label: 'Operating Limits', code: 'LIM' },
  { id: 'hardware', label: 'Hardware Limits', code: 'HW' },
  { id: 'rated', label: 'Rated Output', code: 'OUT' },
];

const field = (f: NumericSpecField) => f;

const setHw = (e: EngineProfile, patch: Partial<EngineHardwareLimits>): EngineProfile => ({
  ...e,
  hardware: { ...hardwareOf(e), ...patch },
});

export const SPEC_FIELDS: NumericSpecField[] = [
  // Geometry
  field({
    key: 'cylinders', group: 'geometry', label: 'Cylinders', unit: '', min: 3, max: 6, step: 1, decimals: 0, beginner: false,
    help: 'Number of cylinders. TorqueLab currently models inline layouts only.',
    get: (e) => e.geometry.cylinders,
    set: (e, v) => ({ ...e, geometry: { ...e.geometry, cylinders: v } }),
  }),
  field({
    key: 'bore', group: 'geometry', label: 'Bore', unit: 'mm', min: 60, max: 110, step: 0.5, decimals: 1, beginner: true,
    help: 'Cylinder diameter. Together with stroke and cylinder count it sets the displacement.',
    get: (e) => e.geometry.boreMm,
    set: (e, v) => ({ ...e, geometry: { ...e.geometry, boreMm: v } }),
  }),
  field({
    key: 'stroke', group: 'geometry', label: 'Stroke', unit: 'mm', min: 60, max: 120, step: 0.5, decimals: 1, beginner: true,
    help: 'Distance the piston travels from top to bottom dead centre. Longer strokes favour low-speed torque but raise piston speed.',
    get: (e) => e.geometry.strokeMm,
    set: (e, v) => ({ ...e, geometry: { ...e.geometry, strokeMm: v } }),
  }),
  field({
    key: 'cr', group: 'geometry', label: 'Compression ratio', unit: ':1', min: 8, max: 24, step: 0.1, decimals: 1, beginner: true,
    help: 'Ratio of cylinder volume at BDC to TDC. Diesels need high compression so the air gets hot enough to ignite the fuel.',
    get: (e) => e.geometry.compressionRatio,
    set: (e, v) => ({ ...e, geometry: { ...e.geometry, compressionRatio: v } }),
  }),
  // Induction
  field({
    key: 'boost', group: 'induction', label: 'Max boost', unit: 'bar', min: 0, max: 3.5, step: 0.05, decimals: 2, beginner: true,
    help: 'Peak intake manifold pressure above atmospheric. More boost means more air mass — and more fuel can be burned cleanly.',
    get: (e) => e.induction.maxBoostBar,
    set: (e, v) => ({ ...e, induction: { ...e.induction, maxBoostBar: v } }),
  }),
  // Fuel
  field({
    key: 'rail', group: 'fuel', label: 'Max rail pressure', unit: 'bar', min: 300, max: 3000, step: 50, decimals: 0, beginner: true,
    help: 'Highest pressure in the common rail. Higher pressure atomises fuel more finely for cleaner, faster combustion.',
    get: (e) => e.fuelSystem.maxRailPressureBar,
    set: (e, v) => ({ ...e, fuelSystem: { ...e.fuelSystem, maxRailPressureBar: v } }),
  }),
  field({
    key: 'events', group: 'fuel', label: 'Injection events / cycle', unit: '', min: 1, max: 8, step: 1, decimals: 0, beginner: false,
    help: 'Pilot, main and post injections per combustion cycle. Pilots soften combustion noise; posts help after-treatment.',
    get: (e) => e.fuelSystem.injectionEventsPerCycle,
    set: (e, v) => ({ ...e, fuelSystem: { ...e.fuelSystem, injectionEventsPerCycle: v } }),
  }),
  // Limits
  field({
    key: 'idle', group: 'limits', label: 'Idle speed', unit: 'rpm', min: 500, max: 1200, step: 10, decimals: 0, beginner: false,
    help: 'Target engine speed with no throttle input when warm.',
    get: (e) => e.limits.idleRpm,
    set: (e, v) => ({ ...e, limits: { ...e.limits, idleRpm: v } }),
  }),
  field({
    key: 'redline', group: 'limits', label: 'Redline', unit: 'rpm', min: 3000, max: 7500, step: 50, decimals: 0, beginner: true,
    help: 'Maximum permitted engine speed. The ECU cuts fuel above this to protect the engine.',
    get: (e) => e.limits.redlineRpm,
    set: (e, v) => ({ ...e, limits: { ...e.limits, redlineRpm: v } }),
  }),
  field({
    key: 'egt', group: 'limits', label: 'EGT protection limit', unit: '°C', min: 600, max: 1000, step: 10, decimals: 0, beginner: false,
    help: 'Exhaust gas temperature at which the ECU starts reducing fuel to protect the turbine and pistons.',
    get: (e) => e.limits.egtLimitC,
    set: (e, v) => ({ ...e, limits: { ...e.limits, egtLimitC: v } }),
  }),
  // Hardware limits
  field({
    key: 'designTorque', group: 'hardware', label: 'Design torque limit', unit: 'N·m', min: 80, max: 1200, step: 5, decimals: 0, beginner: true,
    help: 'The torque the crankshaft, pistons, con-rods and driveline are built to carry continuously. The ECU torque limiter should stay below it; above it, mechanical stress passes 100%.',
    get: (e) => hardwareOf(e).designTorqueNm,
    set: (e, v) => setHw(e, { designTorqueNm: v }),
  }),
  field({
    key: 'turboMax', group: 'hardware', label: 'Turbo compressor limit', unit: 'bar', min: 0, max: 4, step: 0.05, decimals: 2, beginner: true,
    help: 'The most boost this compressor can physically produce. A boost target above it is simply never reached. (The rated "Max boost" is what the turbo is specified to run at in service.)',
    get: (e) => hardwareOf(e).turboMaxBoostBar,
    set: (e, v) => setHw(e, { turboMaxBoostBar: v }),
  }),
  field({
    key: 'injectorMax', group: 'hardware', label: 'Injector capacity', unit: 'mg', min: 10, max: 200, step: 1, decimals: 0, beginner: true,
    help: 'The most fuel each injector can deliver per stroke at full rail pressure. Fuel requested above this is not injected — no calibration value can get past it.',
    get: (e) => hardwareOf(e).injectorMaxMg,
    set: (e, v) => setHw(e, { injectorMaxMg: v }),
  }),
  // Rated output
  field({
    key: 'power', group: 'rated', label: 'Rated power', unit: 'kW', min: 30, max: 300, step: 1, decimals: 0, beginner: true,
    help: 'Peak power the engine is specified to produce. Power = torque × engine speed.',
    get: (e) => e.rated.powerKw,
    set: (e, v) => ({ ...e, rated: { ...e.rated, powerKw: v } }),
  }),
  field({
    key: 'powerRpm', group: 'rated', label: 'Rated power at', unit: 'rpm', min: 2000, max: 7000, step: 50, decimals: 0, beginner: false,
    help: 'Engine speed at which rated power is reached.',
    get: (e) => e.rated.powerRpm,
    set: (e, v) => ({ ...e, rated: { ...e.rated, powerRpm: v } }),
  }),
  field({
    key: 'torque', group: 'rated', label: 'Peak torque', unit: 'N·m', min: 80, max: 900, step: 5, decimals: 0, beginner: true,
    help: 'Maximum twisting force at the crankshaft. Turbo-diesels deliver it across a broad low-RPM plateau.',
    get: (e) => e.rated.torqueNm,
    set: (e, v) => ({ ...e, rated: { ...e.rated, torqueNm: v } }),
  }),
  field({
    key: 'torqueFrom', group: 'rated', label: 'Torque plateau from', unit: 'rpm', min: 900, max: 5000, step: 50, decimals: 0, beginner: false,
    help: 'Engine speed where peak torque begins.',
    get: (e) => e.rated.torqueRpmFrom,
    set: (e, v) => ({ ...e, rated: { ...e.rated, torqueRpmFrom: v } }),
  }),
  field({
    key: 'torqueTo', group: 'rated', label: 'Torque plateau to', unit: 'rpm', min: 1000, max: 6000, step: 50, decimals: 0, beginner: false,
    help: 'Engine speed where peak torque starts to fall away.',
    get: (e) => e.rated.torqueRpmTo,
    set: (e, v) => ({ ...e, rated: { ...e.rated, torqueRpmTo: v } }),
  }),
];

/** Snap a value to the field's step and bounds. Returns null for non-numbers. */
export function clampToField(f: NumericSpecField, v: number): number | null {
  if (!Number.isFinite(v)) return null;
  const stepped = Math.round(v / f.step) * f.step;
  const clamped = Math.min(f.max, Math.max(f.min, stepped));
  return Number(clamped.toFixed(f.decimals));
}
