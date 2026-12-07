/**
 * Words for the Diagnostics page. Codes follow generic OBD-II numbering, but
 * the detection logic and every value are simulated for teaching — they are
 * not any manufacturer's diagnostic procedure.
 */
import type { ComponentFaults } from '@/torquelab/engine/simulation/types';
import type { DtcReaction, FaultSetup, MonitorId, SensorFaultKind, SensorId } from '@/torquelab/engine/diagnostics';
import { NO_FAULTS } from '@/torquelab/engine/simulation/types';

export interface CodeInfo {
  /** One plain-language sentence */
  meaning: string;
  causes: string[];
  /** Diagnostic reasoning steps (in this simulator) */
  checks: string[];
}

const circuitLow = (part: string, sees: string): CodeInfo => ({
  meaning: `The ${part} signal is below the lowest voltage a working sensor can produce — the ECU reads it as ${sees}.`,
  causes: ['Signal wire shorted to ground', 'Broken signal wire on a pulled-down input', 'Faulty sensor'],
  checks: ['Compare the signal voltage with the 0.5–4.5 V healthy range', 'Check whether the reading jumps to a fixed default value', 'A wiring fault reads as an impossible value, not a slightly wrong one'],
});
const circuitHigh = (part: string, sees: string): CodeInfo => ({
  meaning: `The ${part} signal is above the highest voltage a working sensor can produce — the ECU reads it as ${sees}.`,
  causes: ['Signal shorted to the 5 V reference', 'Broken wire or connector on a pulled-up input', 'Faulty sensor'],
  checks: ['Compare the signal voltage with the 0.5–4.5 V healthy range', 'Check whether the reading jumps to a fixed default value', 'A wiring fault reads as an impossible value, not a slightly wrong one'],
});

export const CODE_INFO: Record<string, CodeInfo> = {
  P2122: circuitLow('accelerator pedal', 'pedal released'),
  P2123: circuitHigh('accelerator pedal', 'pedal beyond fully pressed'),
  P0237: circuitLow('boost pressure (MAP)', 'a vacuum no diesel can make'),
  P0238: circuitHigh('boost pressure (MAP)', 'more pressure than the sensor’s range'),
  P0102: circuitLow('mass air flow (MAF)', 'almost no air'),
  P0103: circuitHigh('mass air flow (MAF)', 'more air than the engine could ever draw'),
  P0112: circuitLow('intake air temperature', 'extremely hot air'),
  P0113: circuitHigh('intake air temperature', 'extremely cold air'),
  P0117: circuitLow('coolant temperature', 'boiling-hot coolant'),
  P0118: circuitHigh('coolant temperature', 'arctic-cold coolant'),
  P0192: circuitLow('rail pressure', 'no fuel pressure'),
  P0193: circuitHigh('rail pressure', 'pressure beyond the sensor’s range'),
  P0545: circuitLow('exhaust temperature', 'cold exhaust'),
  P0546: circuitHigh('exhaust temperature', 'exhaust hotter than the sensor’s range'),
  P0101: {
    meaning: 'The air-flow reading does not agree with the air the ECU expects from engine speed and boost.',
    causes: ['MAF sensor reading wrong (dirty, damaged or noisy)', 'Boost sensor reading wrong — the expectation is built from it', 'Air leak between the sensors and the engine'],
    checks: ['Compare measured and expected air flow in the self-check details', 'Check the boost sensor reading — a bad expectation looks like a bad MAF', 'Look for a code on the boost sensor at the same time'],
  },
  P0299: {
    meaning: 'Boost stayed well below the ECU’s target for several seconds while the turbo should have been able to make it.',
    causes: ['Leak in the charge-air pipes or intercooler', 'Turbo vanes stuck open (variable-geometry turbo)', 'Boost sensor reading low', 'A calibration asking for more boost than the turbo can make'],
    checks: ['Note the freeze frame: at what speed and load did it fail?', 'Low-speed only → suspect the vane control; all speeds → suspect a leak', 'Compare the vane command: maxed out but boost still low points to the air path', 'Rule out the boost sensor before blaming the turbo'],
  },
  P0234: {
    meaning: 'Boost went well above the ECU’s target.',
    causes: ['Turbo control stuck in the closed / high-boost position', 'Boost sensor reading high', 'A calibration with an unrealistic boost target'],
    checks: ['Compare measured boost with the target in the scope', 'Check the boost sensor reading at idle — it should show close to zero boost', 'Look at the vane / wastegate command'],
  },
  P0087: {
    meaning: 'Rail pressure stayed well below the ECU’s target — the high-pressure pump and regulator cannot keep up.',
    causes: ['Weak high-pressure pump or pressure regulator', 'Fuel supply restriction (filter, lift pump)', 'Rail pressure sensor reading low'],
    checks: ['Note the freeze frame: rail faults usually appear at high load, when the target is highest', 'Look at the regulator command — near 100% with low pressure means the hardware can’t deliver', 'Compare rail pressure at idle, where the target is low'],
  },
  P0128: {
    meaning: 'After a cold start the coolant warmed up much more slowly than the ECU’s own warm-up model predicted.',
    causes: ['Thermostat stuck open — coolant reaches the radiator too early', 'Coolant temperature sensor reading low', 'Very cold weather with little load (the model accounts for most of this)'],
    checks: ['This check only runs after a cold start, once per warm-up', 'Compare the measured coolant temperature with the ECU’s warm-up model', 'An offset sensor and a stuck thermostat give the same code — check the sensor reading against the true temperature'],
  },
  P0263: {
    meaning: 'At idle, cylinder 1 contributes noticeably less than the others. The ECU spots this from tiny speed changes of the crankshaft.',
    causes: ['Partly blocked or worn injector on cylinder 1', 'Low compression on cylinder 1', 'Injector wiring problem'],
    checks: ['The check only runs at idle — let the engine idle to see it', 'Look at the cylinder 1 balance figure in the self-check details', 'A large deficit at idle also costs torque at full load'],
  },
};

export const REACTION_LABEL: Record<DtcReaction, string> = {
  mil: 'Warning light on',
  limp: 'Limp mode: torque and boost limited',
  pedalLimp: 'Pedal response limited to 30%',
  fanOn: 'Radiator fan forced on',
};

export const STATUS_INFO = {
  pending: 'Detected but not yet confirmed. The warning light stays off; the fault must keep failing to mature.',
  confirmed: 'Confirmed fault. The warning light is on and a freeze frame was saved.',
  history: 'Confirmed earlier, but its self-check has passed since. Warning light off; the record stays until codes are cleared.',
} as const;

export const MONITOR_INFO: Record<MonitorId, { label: string; explain: string; runs: string }> = {
  pedalCircuit: { label: 'Pedal sensor circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  mapCircuit: { label: 'Boost sensor circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  mafCircuit: { label: 'Air-flow sensor circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  iatCircuit: { label: 'Intake temp. circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  ectCircuit: { label: 'Coolant temp. circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  railCircuit: { label: 'Rail pressure circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  egtCircuit: { label: 'Exhaust temp. circuit', explain: 'Signal voltage inside the healthy range.', runs: 'Ignition on' },
  mafPlausibility: { label: 'Air-flow plausibility', explain: 'Measured air flow vs. the flow expected from speed and boost.', runs: 'Engine running above idle' },
  boostControl: { label: 'Boost control', explain: 'Measured boost vs. the ECU’s boost target.', runs: 'Above turbo spool speed with a real boost target' },
  railControl: { label: 'Rail pressure control', explain: 'Measured rail pressure vs. the ECU’s target.', runs: 'Engine running' },
  thermostat: { label: 'Thermostat', explain: 'Coolant warm-up vs. the ECU’s warm-up model.', runs: 'Once per cold start' },
  cylinderBalance: { label: 'Cylinder balance', explain: 'Each cylinder’s contribution from crankshaft speed ripple.', runs: 'At idle' },
};

export const MONITOR_STATUS_LABEL = { notRun: 'Not run', running: 'Running', pass: 'Pass', fail: 'Fail' } as const;

export const SENSOR_INFO: Record<SensorId, { label: string; short: string; explain: string; decimals: number }> = {
  pedal: { label: 'Accelerator pedal', short: 'Pedal', explain: 'What the driver is asking for. The ECU turns this into a fuel request.', decimals: 0 },
  map: { label: 'Boost pressure (MAP)', short: 'MAP', explain: 'Absolute pressure in the intake manifold. Boost = this − barometric pressure.', decimals: 2 },
  maf: { label: 'Mass air flow', short: 'MAF', explain: 'Mass of air entering the engine each second.', decimals: 1 },
  iat: { label: 'Intake air temperature', short: 'IAT', explain: 'Charge-air temperature after the intercooler. NTC thermistor: voltage falls as it warms.', decimals: 0 },
  ect: { label: 'Coolant temperature', short: 'ECT', explain: 'Engine coolant temperature. NTC thermistor: voltage falls as it warms.', decimals: 0 },
  rail: { label: 'Fuel rail pressure', short: 'Rail', explain: 'Common-rail fuel pressure feeding the injectors.', decimals: 0 },
  egt: { label: 'Exhaust gas temperature', short: 'EGT', explain: 'Exhaust temperature before the turbine. Used to protect the turbo.', decimals: 0 },
};

export const SENSOR_FAULT_INFO: Record<SensorFaultKind, { label: string; explain: string }> = {
  open: { label: 'Open circuit', explain: 'Broken wire. The input floats to its pull-up or pull-down voltage.' },
  shortGround: { label: 'Short to ground', explain: 'Signal wire touching ground: 0 V.' },
  shortSupply: { label: 'Short to 5 V', explain: 'Signal wire touching the sensor supply: 5 V.' },
  stuck: { label: 'Stuck', explain: 'Freezes at the reading it had when the fault started.' },
  offset: { label: 'Reads off', explain: 'Plausible but wrong — the hardest kind to spot.' },
  noisy: { label: 'Noisy', explain: 'Random error on every reading (e.g. a poor connection).' },
};

/** Default size of an offset fault, in the sensor's units */
export const OFFSET_DEFAULT: Record<SensorId, { amount: number; limits: [number, number]; step: number }> = {
  pedal: { amount: 15, limits: [-50, 50], step: 1 },
  map: { amount: -0.5, limits: [-1.5, 1.5], step: 0.05 },
  maf: { amount: -40, limits: [-150, 150], step: 5 },
  iat: { amount: 30, limits: [-60, 60], step: 5 },
  ect: { amount: -20, limits: [-60, 60], step: 5 },
  rail: { amount: -300, limits: [-1000, 1000], step: 50 },
  egt: { amount: -150, limits: [-400, 400], step: 10 },
};
export const NOISE_DEFAULT = { amount: 5, limits: [0.5, 20] as [number, number] };

export const COMPONENT_FAULT_INFO: Record<keyof ComponentFaults, { label: string; explain: string; typical: number }> = {
  boostLeak: { label: 'Charge-air leak', explain: 'A split hose or loose clamp after the turbo. Less boost reaches the engine at every speed.', typical: 0.8 },
  vgtStuckOpen: { label: 'Turbo vanes stuck open', explain: 'The variable-geometry vanes can’t close, so the turbo is weak at low engine speed.', typical: 1 },
  railRegulatorWeak: { label: 'Weak rail pressure regulator', explain: 'The pump and regulator can’t reach high rail pressure. Shows up under load.', typical: 0.8 },
  injectorBlocked: { label: 'Blocked injector (cylinder 1)', explain: 'Cylinder 1 gets less fuel. The engine idles rougher and loses some power.', typical: 0.7 },
  thermostatStuckOpen: { label: 'Thermostat stuck open', explain: 'Coolant flows through the radiator from cold, so the engine warms up very slowly.', typical: 1 },
};

// ── Ready-made scenarios ──────────────────────────────────────────────────
export interface Scenario {
  id: string;
  label: string;
  /** The underlying fault, named the way a technician would */
  cause: string;
  story: string;
  /** What to do to make it show */
  howToSee: string;
  setup: FaultSetup;
  /** Needs a cold engine (thermostat check) */
  coldStart?: boolean;
}

const comp = (f: Partial<ComponentFaults>): FaultSetup => ({ components: { ...NO_FAULTS, ...f }, sensors: {} });
const sens = (s: FaultSetup['sensors']): FaultSetup => ({ components: NO_FAULTS, sensors: s });

export const SCENARIOS: Scenario[] = [
  { id: 'boost-leak', cause: 'Charge-air leak', label: 'Loss of power under load', story: 'The car feels flat when accelerating hard.', howToSee: 'Accelerate at full load for a few seconds.', setup: comp({ boostLeak: 0.8 }) },
  { id: 'vgt', cause: 'Turbo vanes stuck open', label: 'Weak when pulling at low speed', story: 'Sluggish pulling away and on hills; fine at higher revs.', howToSee: 'Use “Hill climb” at a low engine speed.', setup: comp({ vgtStuckOpen: 1 }) },
  { id: 'rail', cause: 'Weak rail pressure regulator', label: 'Power cut at high load', story: 'Drives normally, then drops into reduced power when worked hard.', howToSee: 'Accelerate at full load.', setup: comp({ railRegulatorWeak: 0.8 }) },
  { id: 'injector', cause: 'Blocked injector, cylinder 1', label: 'Rough idle', story: 'Idle feels uneven and the engine seems a little down on power.', howToSee: 'Let the engine idle for a few seconds.', setup: comp({ injectorBlocked: 0.7 }) },
  { id: 'thermostat', cause: 'Thermostat stuck open', label: 'Slow to warm up', story: 'The temperature gauge takes ages to rise in the morning.', howToSee: 'Start from cold and drive (use ×20 time).', setup: comp({ thermostatStuckOpen: 1 }), coldStart: true },
  { id: 'map-open', cause: 'Boost sensor — open circuit', label: 'Sudden reduced power', story: 'Warning light on and reduced power straight away.', howToSee: 'Any driving — the code sets within seconds.', setup: sens({ map: { kind: 'open' } }) },
  { id: 'map-offset', cause: 'Boost sensor reading low', label: 'Underboost — or is it?', story: 'Same symptoms as a boost leak… but the turbo is fine.', howToSee: 'Accelerate at full load, then compare sensor and true boost.', setup: sens({ map: { kind: 'offset', amount: -0.6 } }) },
  { id: 'ect-open', cause: 'Coolant sensor — open circuit', label: 'Fan running constantly', story: 'The radiator fan never stops, even from cold.', howToSee: 'Switch on and idle.', setup: sens({ ect: { kind: 'open' } }) },
  { id: 'pedal', cause: 'Pedal sensor shorted to 5 V', label: 'Pedal barely responds', story: 'Pressing the pedal hard gives only gentle acceleration.', howToSee: 'Accelerate at full load.', setup: sens({ pedal: { kind: 'shortSupply' } }) },
  { id: 'maf-noisy', cause: 'Noisy air-flow sensor', label: 'Air-flow reading jumps around', story: 'Intermittent warning light after a connector was disturbed.', howToSee: 'Cruise for a while.', setup: sens({ maf: { kind: 'noisy', amount: 15 } }) },
];

export const DIAG_GUIDE = [
  { title: '1 · Drive and watch', body: 'Choose a driving situation. The simulated ECU checks its sensors and systems continuously — each check only runs when its conditions are met.' },
  { title: '2 · Add a fault', body: 'Pick a scenario (or a mystery fault). Some faults break a wire, some make a sensor lie, some damage the engine itself.' },
  { title: '3 · Read the evidence', body: 'Codes say which check failed, not which part is broken. Use the freeze frame, live data and scope to find the real cause.' },
];

export const DIAG_DISCLAIMER =
  'Simulated ECU for learning. No real vehicle, OBD port, scan tool or J2534 interface is used, and nothing here is a manufacturer diagnostic procedure.';

export const DRIVE_PRESETS = {
  idle: { label: 'Idle', pedal: 0, load: 'neutral', explain: 'Engine idling, no load.' },
  cruise: { label: 'Cruise', pedal: 0.35, load: 'road', explain: 'Light throttle on a level road.' },
  accelerate: { label: 'Full load', pedal: 1, load: 'heavy', explain: 'Pedal to the floor with a heavy load.' },
  climb: { label: 'Hill climb', pedal: 1, load: 'dyno', explain: 'Full load held at a steady engine speed — like towing up a long hill.' },
} as const;
export type DrivePreset = keyof typeof DRIVE_PRESETS;
