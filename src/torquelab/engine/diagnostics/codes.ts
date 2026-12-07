/**
 * Simulated diagnostic trouble codes. Code numbers follow the generic
 * SAE J2012 / OBD-II scheme so they look familiar, but detection thresholds
 * and timings are simplified teaching values, not any manufacturer's logic.
 */
import type { DtcDef, MonitorId, SensorId } from './types';

/** Low / high input codes for each sensor circuit. */
export const CIRCUIT_CODES: Record<SensorId, { monitor: MonitorId; low: string; high: string }> = {
  pedal: { monitor: 'pedalCircuit', low: 'P2122', high: 'P2123' },
  map: { monitor: 'mapCircuit', low: 'P0237', high: 'P0238' },
  maf: { monitor: 'mafCircuit', low: 'P0102', high: 'P0103' },
  iat: { monitor: 'iatCircuit', low: 'P0112', high: 'P0113' },
  ect: { monitor: 'ectCircuit', low: 'P0117', high: 'P0118' },
  rail: { monitor: 'railCircuit', low: 'P0192', high: 'P0193' },
  egt: { monitor: 'egtCircuit', low: 'P0545', high: 'P0546' },
};

const circuit = (code: string, title: string, monitor: MonitorId, reactions: DtcDef['reactions']): DtcDef => ({
  code,
  title,
  monitor,
  system: 'sensor',
  reactions,
  pendingS: 0.2,
  confirmS: 1,
});

export const DTC_DEFS: DtcDef[] = [
  circuit('P2122', 'Accelerator pedal position sensor D — circuit low', 'pedalCircuit', ['mil', 'pedalLimp']),
  circuit('P2123', 'Accelerator pedal position sensor D — circuit high', 'pedalCircuit', ['mil', 'pedalLimp']),
  circuit('P0237', 'Turbocharger boost sensor A — circuit low', 'mapCircuit', ['mil', 'limp']),
  circuit('P0238', 'Turbocharger boost sensor A — circuit high', 'mapCircuit', ['mil', 'limp']),
  circuit('P0102', 'Mass air flow sensor A — circuit low', 'mafCircuit', ['mil']),
  circuit('P0103', 'Mass air flow sensor A — circuit high', 'mafCircuit', ['mil']),
  circuit('P0112', 'Intake air temperature sensor 1 — circuit low', 'iatCircuit', ['mil']),
  circuit('P0113', 'Intake air temperature sensor 1 — circuit high', 'iatCircuit', ['mil']),
  circuit('P0117', 'Engine coolant temperature sensor 1 — circuit low', 'ectCircuit', ['mil', 'fanOn']),
  circuit('P0118', 'Engine coolant temperature sensor 1 — circuit high', 'ectCircuit', ['mil', 'fanOn']),
  circuit('P0192', 'Fuel rail pressure sensor A — circuit low', 'railCircuit', ['mil', 'limp']),
  circuit('P0193', 'Fuel rail pressure sensor A — circuit high', 'railCircuit', ['mil', 'limp']),
  circuit('P0545', 'Exhaust gas temperature sensor — circuit low (bank 1, sensor 1)', 'egtCircuit', ['mil', 'limp']),
  circuit('P0546', 'Exhaust gas temperature sensor — circuit high (bank 1, sensor 1)', 'egtCircuit', ['mil', 'limp']),
  { code: 'P0101', title: 'Mass air flow sensor A — range/performance', monitor: 'mafPlausibility', system: 'air', reactions: ['mil'], pendingS: 2, confirmS: 4 },
  { code: 'P0299', title: 'Turbocharger A — underboost', monitor: 'boostControl', system: 'air', reactions: ['mil', 'limp'], pendingS: 2, confirmS: 5 },
  { code: 'P0234', title: 'Turbocharger A — overboost', monitor: 'boostControl', system: 'air', reactions: ['mil', 'limp'], pendingS: 1, confirmS: 2 },
  { code: 'P0087', title: 'Fuel rail / system pressure — too low', monitor: 'railControl', system: 'fuel', reactions: ['mil', 'limp'], pendingS: 1, confirmS: 3 },
  {
    code: 'P0128',
    title: 'Coolant thermostat — temperature below regulating temperature',
    monitor: 'thermostat',
    system: 'cooling',
    reactions: ['mil'],
    // One-shot check: decided once per warm-up.
    pendingS: 0,
    confirmS: 0,
  },
  { code: 'P0263', title: 'Cylinder 1 — contribution / balance', monitor: 'cylinderBalance', system: 'combustion', reactions: ['mil'], pendingS: 1.5, confirmS: 3 },
];

export const DTC_BY_CODE: Record<string, DtcDef> = Object.fromEntries(DTC_DEFS.map((d) => [d.code, d]));

export const MONITOR_IDS: MonitorId[] = [
  'pedalCircuit',
  'mapCircuit',
  'mafCircuit',
  'iatCircuit',
  'ectCircuit',
  'railCircuit',
  'egtCircuit',
  'mafPlausibility',
  'boostControl',
  'railControl',
  'thermostat',
  'cylinderBalance',
];

export const CODES_BY_MONITOR: Record<MonitorId, string[]> = Object.fromEntries(
  MONITOR_IDS.map((m) => [m, DTC_DEFS.filter((d) => d.monitor === m).map((d) => d.code)]),
) as Record<MonitorId, string[]>;

// ── Detection thresholds (simplified, illustrative) ───────────────────────
export const THRESHOLDS = {
  /** Underboost when measured boost is this far below target, bar */
  underboostBar: 0.35,
  /** Overboost when measured boost is this far above target, bar */
  overboostBar: 0.45,
  /** Boost check only runs this far above the turbo's spool speed, rpm */
  boostEnableAboveSpoolRpm: 300,
  /** Rail pressure low when below target by the larger of these */
  railLowBar: 150,
  railLowFraction: 0.12,
  /** MAF reading vs speed-density estimate */
  mafPlausibilityRatio: 0.25,
  /** Thermostat check: only after a start below this coolant temperature, °C */
  thermostatColdStartC: 60,
  /** …decided when the ECU's warm-up model reaches this, °C */
  thermostatDecideC: 80,
  /** …fails if measured coolant lags the model by more than this, °C */
  thermostatLagC: 8,
  /** Cylinder balance deficit that counts as a fault, % */
  balancePct: 20,
  /** Seconds of continuous passing before a monitor reports "pass" */
  passS: 2,
  /** Seconds a confirmed code's check must keep passing before the MIL goes out */
  healS: 10,
  /** Seconds a pending code's check must keep passing before it is dropped */
  pendingClearS: 5,
} as const;

/** Limp mode: torque capped to this share of the calibration's peak limit, boost to this, bar. */
export const LIMP = { torqueShare: 0.6, boostCapBar: 0.6, pedalLimp: 0.3 } as const;
