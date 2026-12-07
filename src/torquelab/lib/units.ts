/**
 * Display units. Every calculation in TorqueLab is metric; this module only
 * converts values on their way to the screen (or a CSV export).
 */
import { fmt } from './format';

export type UnitSystem = 'metric' | 'imperial';
export const UNIT_SYSTEMS: UnitSystem[] = ['metric', 'imperial'];

/** Kinds of value that change with the unit system. `tempDelta` is a temperature difference (no +32). */
export type Quantity = 'power' | 'torque' | 'pressure' | 'temperature' | 'tempDelta' | 'speed' | 'flow' | 'fuelRate';

interface Def {
  unit: Record<UnitSystem, string>;
  /** metric → imperial */
  toImperial: (v: number) => number;
  /** decimals to drop (or add, if negative) when shown in imperial, relative to the metric precision */
  imperialDecimalShift: number;
}

const DEFS: Record<Quantity, Def> = {
  power: { unit: { metric: 'kW', imperial: 'hp' }, toImperial: (v) => v * 1.341022, imperialDecimalShift: 0 },
  torque: { unit: { metric: 'N·m', imperial: 'lb·ft' }, toImperial: (v) => v * 0.7375621, imperialDecimalShift: 0 },
  pressure: { unit: { metric: 'bar', imperial: 'psi' }, toImperial: (v) => v * 14.50377, imperialDecimalShift: 1 },
  temperature: { unit: { metric: '°C', imperial: '°F' }, toImperial: (v) => (v * 9) / 5 + 32, imperialDecimalShift: 0 },
  tempDelta: { unit: { metric: '°C', imperial: '°F' }, toImperial: (v) => (v * 9) / 5, imperialDecimalShift: 0 },
  speed: { unit: { metric: 'km/h', imperial: 'mph' }, toImperial: (v) => v * 0.6213712, imperialDecimalShift: 0 },
  flow: { unit: { metric: 'kg/h', imperial: 'lb/h' }, toImperial: (v) => v * 2.204623, imperialDecimalShift: 0 },
  /** Fuel consumption by volume; US gallons */
  fuelRate: { unit: { metric: 'L/h', imperial: 'gal/h' }, toImperial: (v) => v * 0.2641721, imperialDecimalShift: -1 },
};

export const isUnitSystem = (v: unknown): v is UnitSystem => v === 'metric' || v === 'imperial';

export function convert(q: Quantity, metricValue: number, sys: UnitSystem): number {
  return sys === 'metric' ? metricValue : DEFS[q].toImperial(metricValue);
}

export function unitLabel(q: Quantity, sys: UnitSystem): string {
  return DEFS[q].unit[sys];
}

/** Decimals to show in `sys`, given the precision the value is shown with in metric. */
export function decimalsFor(q: Quantity, metricDecimals: number, sys: UnitSystem): number {
  return sys === 'metric' ? metricDecimals : Math.max(0, metricDecimals - DEFS[q].imperialDecimalShift);
}

/** Number only, converted and rounded: "113" */
export function fmtValue(q: Quantity, metricValue: number, sys: UnitSystem, metricDecimals = 0): string {
  return fmt(convert(q, metricValue, sys), decimalsFor(q, metricDecimals, sys));
}

/** Number with unit: "113 hp" */
export function fmtQuantity(q: Quantity, metricValue: number, sys: UnitSystem, metricDecimals = 0): string {
  return `${fmtValue(q, metricValue, sys, metricDecimals)} ${unitLabel(q, sys)}`;
}

/**
 * A signed difference with unit: "+11 lb·ft". Temperatures use the
 * difference conversion, so +20 °C reads +36 °F, not +68 °F.
 */
export function fmtDelta(q: Quantity, metricDelta: number, sys: UnitSystem, metricDecimals = 0): string {
  const kind: Quantity = q === 'temperature' ? 'tempDelta' : q;
  const v = convert(kind, metricDelta, sys);
  const d = decimalsFor(kind, metricDecimals, sys);
  const s = fmt(Math.abs(v), d);
  const sign = Number(s.replace(/,/g, '')) === 0 ? '' : v > 0 ? '+' : '−';
  return `${sign}${s} ${unitLabel(kind, sys)}`;
}

/** Everything a component needs for one unit system. */
export interface Units {
  system: UnitSystem;
  label: (q: Quantity) => string;
  convert: (q: Quantity, metricValue: number) => number;
  value: (q: Quantity, metricValue: number, metricDecimals?: number) => string;
  format: (q: Quantity, metricValue: number, metricDecimals?: number) => string;
  delta: (q: Quantity, metricDelta: number, metricDecimals?: number) => string;
  decimals: (q: Quantity, metricDecimals: number) => number;
}

export function unitsFor(system: UnitSystem): Units {
  return {
    system,
    label: (q) => unitLabel(q, system),
    convert: (q, v) => convert(q, v, system),
    value: (q, v, d) => fmtValue(q, v, system, d),
    format: (q, v, d) => fmtQuantity(q, v, system, d),
    delta: (q, v, d) => fmtDelta(q, v, system, d),
    decimals: (q, d) => decimalsFor(q, d, system),
  };
}

export const METRIC = unitsFor('metric');
export const IMPERIAL = unitsFor('imperial');
export const unitsOf = (s: UnitSystem): Units => (s === 'imperial' ? IMPERIAL : METRIC);

export const UNIT_SYSTEM_INFO: Record<UnitSystem, { label: string; summary: string }> = {
  metric: { label: 'Metric', summary: 'kW · N·m · bar · °C · km/h' },
  imperial: { label: 'Imperial', summary: 'hp · lb·ft · psi · °F · mph' },
};
