/** Phase 1 actuators. The ECU drives them and judges them by current and feedback. Typical teaching values. */
import { dieselAirflowGs } from '../formulas';
import { K, R, RL, V, solveDc, type El } from '../circuit';
import { clamp, harness, mean, range, run, wireAmps, type PartCycle, type PartModel, type PartState } from '../part';

type Result = Pick<PartCycle, 'status' | 'value' | 'code' | 'healthy'>;

// ── Common rail solenoid injector ─────────────────────────────────────────
export const INJECTOR = {
  windowS: 0.005,
  samples: 2500,
  coilOhm: 0.3,
  coilH: 150e-6,
  boostV: 65,
  peakA: 20,
  holdHighA: 13,
  holdLowA: 11,
  tripA: 40,
  pilotAt: 0.0005,
  pilotS: 0.00025,
  mainAt: 0.002,
  /** Armature moves when the current passes these levels, taking this long */
  pullA: 10,
  dropA: 6,
  flightS: 120e-6,
  emfV: 5,
  /** Needle opening time at 1000 bar, s; closing time */
  openS: 350e-6,
  closeS: 300e-6,
  /** mg per ms of full lift per √bar */
  flow: 1.1,
} as const;
const enum Drive { off, boost, battery, coast, recover }

export const injector: PartModel = {
  id: 'injector',
  kind: 'actuator',
  pins: [
    { number: 1, role: 'signal', live: true, scale: 65, fromEcu: true },
    { number: 2, role: 'ground' },
  ],
  wiring: { pin: 1, rail: 'r12', groundPin: 2, ohm: 2 },
  controls: [
    { id: 'duration', min: 0.3, max: 2, step: 0.05, start: 1, decimals: 2 },
    { id: 'pressure', min: 300, max: 1800, step: 50, start: 1000, decimals: 0 },
  ],
  simulate(s) {
    const J = INJECTOR;
    const dt = J.windowS / J.samples;
    const running = s.key === 'running' && s.connected;
    const wires = [...harness(injector, s), RL('s1', 's2', J.coilOhm, J.coilH)];
    const low = R('e2', '0', 0.02);
    const circuits: El[][] = [
      [...wires, R('e1', '0', 10000), R('e2', '0', 10000)],
      [...wires, V('e1', '0', J.boostV, 0.05), low],
      [...wires, V('e1', '0', 12, 0.05), low],
      [...wires, V('e1', '0', -0.7, 0.05), low],
      [...wires, V('e1', '0', -0.7, 0.05), V('e2', '0', J.boostV, 0.05)],
    ];
    const mainEnd = J.mainAt + s.x.duration / 1000;
    const commanded = (t: number) => running && ((t >= J.pilotAt && t < J.pilotAt + J.pilotS) || (t >= J.mainAt && t < mainEnd));

    let mode: Drive = Drive.off;
    let boosted = false;
    let boostS = 0;
    let tripped = false;
    let armature = 0;
    let needle = 0;
    const lift = new Float64Array(J.samples);
    const valve = new Float64Array(J.samples);
    const solution = run({
      circuits,
      samples: J.samples,
      dt,
      step: (i, now) => {
        const t = i * dt;
        const amp = now.amps[0];
        const source = mode === Drive.boost ? J.boostV : mode === Drive.battery ? 12 : null;
        if (source !== null && Math.abs(source - now.volts('e1')) / 0.05 > J.tripA) tripped = true;
        if (tripped) mode = Drive.off;
        else if (commanded(t)) {
          if (!boosted) {
            mode = Drive.boost;
            boostS += dt;
            if (amp >= J.peakA || boostS > 200e-6) {
              boosted = true;
              mode = amp >= J.peakA ? Drive.coast : Drive.battery;
            }
          } else if (amp > J.holdHighA) mode = Drive.coast;
          else if (amp < J.holdLowA) mode = Drive.battery;
        } else {
          boosted = false;
          boostS = 0;
          mode = amp > 0.05 && mode !== Drive.off ? Drive.recover : Drive.off;
        }
        const before = armature;
        if (s.fault !== 'part') {
          if (amp > J.pullA) armature = Math.min(1, armature + dt / J.flightS);
          else if (amp < J.dropA) armature = Math.max(0, armature - dt / J.flightS);
        }
        needle = clamp(needle + (armature > 0.5 ? (dt / J.openS) * Math.sqrt(s.x.pressure / 1000) : -dt / J.closeS), 0, 1);
        lift[i] = needle;
        valve[i] = armature;
        return { circuit: mode, emf: armature > before ? J.emfV : 0 };
      },
    });
    const { volts } = solution;
    const amps = solution.amps[0];
    const peak = range(amps).max;
    const from = Math.round((J.mainAt + 0.0002) / dt);
    const to = Math.round(mainEnd / dt);
    const hold = to > from + 20 ? mean(amps.slice(from, to)) : J.holdLowA;
    const openMs = lift.reduce((a, b) => a + b, 0) * dt * 1000;
    const quantity = J.flow * openMs * Math.sqrt(s.x.pressure);
    const result: Result = !running
      ? { status: s.key === 'off' ? 'off' : 'waiting', value: null, code: null, healthy: true }
      : tripped
        ? { status: 'short', value: null, code: 'P0201', healthy: false }
        : peak < 2
          ? { status: 'open', value: null, code: 'P0201', healthy: false }
          : hold < 8
            ? { status: 'weak', value: peak, code: 'P0201', healthy: false }
            : { status: 'fired', value: peak, code: null, healthy: true };
    return {
      state: s,
      volts,
      els: circuits[0],
      periodS: running ? J.windowS : 0,
      viewS: 6,
      lanes: [
        { id: 'current', unit: 'A', table: amps },
        { id: 'voltage', unit: 'V', table: volts.e1.map((v, i) => v - volts.e2[i]) },
      ],
      phys: { pressure: s.x.pressure, quantity },
      motion: { lift, valve, amps },
      readouts: [
        { id: 'quantity', value: quantity, decimals: 1 },
        { id: 'peak', value: peak, decimals: 1 },
        { id: 'hold', value: peak < 2 ? 0 : hold, decimals: 1, more: true },
        { id: 'open', value: openMs, decimals: 2, more: true },
        { id: 'coil', value: J.coilOhm, decimals: 1, more: true },
      ],
      ...result,
    };
  },
  curve: {
    x: 'duration',
    // The needle opens and closes on ramps, so fuel grows in a straight line once it is fully open.
    y: (ms, s) => injector.simulate({ ...s, x: { ...s.x, duration: ms }, key: 'running', connected: true, fault: null }).phys.quantity,
    dot: (c) => c.phys.quantity,
    decimals: 0,
    points: 5,
  },
  challenge: [
    (c) => c.healthy && c.state.fault === null && Math.abs(c.phys.quantity - 45) <= 2 && c.state.x.pressure <= 800,
    (c) => c.healthy && c.state.fault === null && Math.abs(c.phys.quantity - 45) <= 2 && c.state.x.pressure >= 1600,
  ],
};

// ── DC motor with position feedback (EGR valve and turbo vanes) ───────────
export const MOTOR = { ohm: 3, henry: 2e-3, windowS: 0.004, pulses: 4, samples: 1600, tripA: 15, restA: 0.25, springA: 1.05, maxDuty: 0.95 } as const;
const motorPins: PartModel['pins'] = [
  { number: 1, role: 'signal', live: true, scale: 12, fromEcu: true },
  { number: 2, role: 'ground' },
  { number: 3, role: 'supply', electronic: true },
  { number: 4, role: 'signal', live: true, scale: 5, electronic: true },
  { number: 5, role: 'ground', electronic: true },
];
const motorWiring: PartModel['wiring'] = { pin: 1, rail: 'r12', groundPin: 5, ohm: 150 };

interface MotorResult {
  volts: Record<string, Float64Array>;
  els: El[];
  /** True position and the position the ECU reads, 0–1 */
  position: number;
  read: number;
  duty: number;
  amps: number;
  electrical: 'ok' | 'open' | 'short';
}

/** ECU closes the loop on the feedback signal: it adds duty until the reading matches the command. */
function driveMotor(s: PartState, command: number, stuckAt: number): MotorResult {
  const m = { pins: motorPins, wiring: motorWiring };
  const running = s.key === 'running' && s.connected;
  const feedback = (pos: number): El[] => [
    R('s3', 's5', 625),
    K('s4', 's5', 's3', 's5', 0.1 + 0.8 * pos, 100),
    R('e3', 'r5', 0.05),
    R('e4', '0', 47000),
    R('e5', '0', 0.01),
  ];
  const reading = (pos: number) => (solveDc([...harness(m, s), ...feedback(pos)]).e4 - 0.5) / 4;
  const wiringOk = s.fault !== 'open' && s.fault !== 'short-ground' && s.fault !== 'short-supply';
  const r0 = reading(0);
  const r1 = reading(1);
  const wanted = r1 - r0 > 0.1 ? clamp((command - r0) / (r1 - r0), 0, 1) : 0;
  // A spring pulls the mechanism home when the motor can't.
  const position = s.fault === 'part' ? stuckAt : running && wiringOk ? wanted : 0;
  const pushing = s.fault === 'part' && Math.abs(command - stuckAt) > 0.03;
  const duty = !running ? 0 : pushing && command > stuckAt ? MOTOR.maxDuty : clamp(((MOTOR.restA + MOTOR.springA * wanted) * (MOTOR.ohm + 0.4)) / 12, 0.06, MOTOR.maxDuty);

  const wires = [...harness(m, s), RL('s1', 's2', MOTOR.ohm, MOTOR.henry), ...feedback(position)];
  const circuits: El[][] = [
    [...wires, R('e1', '0', 10000), R('e2', '0', 10000)],
    [...wires, V('e1', '0', 12, 0.1), R('e2', '0', 0.1)],
    [...wires, R('e1', '0', 0.1), R('e2', '0', 0.1)],
  ];
  let tripped = false;
  let last = 0;
  const { volts, amps } = run({
    circuits,
    samples: MOTOR.samples,
    dt: MOTOR.windowS / MOTOR.samples,
    settle: 2,
    step: (i, now) => {
      if (last === 1 && Math.abs(12 - now.volts('e1')) / 0.1 > MOTOR.tripA) tripped = true;
      if (last === 2 && Math.abs(now.volts('e1')) / 0.1 > MOTOR.tripA) tripped = true;
      const on = ((i / MOTOR.samples) * MOTOR.pulses) % 1 < duty;
      last = !running || tripped ? 0 : on ? 1 : 2;
      return { circuit: last };
    },
  });
  const drawn = mean(amps[0]);
  return {
    volts,
    els: circuits[0],
    position,
    read: (mean(volts.e4) - 0.5) / 4,
    duty,
    amps: drawn,
    electrical: tripped ? 'short' : running && drawn < 0.02 ? 'open' : 'ok',
  };
}

const motorLanes = (m: MotorResult): PartCycle['lanes'] => [
  { id: 'motor', unit: 'V', table: m.volts.e1.map((v, i) => v - m.volts.e2[i]) },
  { id: 'feedback', unit: 'V', table: m.volts.e4 },
];

/** Share of the cylinder charge replaced by exhaust gas with the valve fully open, and example conditions. */
export const EGR = { maxShare: 0.45, rpm: 1800, kPa: 105, tempC: 40, stuckAt: 0.12, flameC: 2300, coolingC: 900 } as const;
export const egrAir = (open: number): number => dieselAirflowGs(EGR.rpm, EGR.kPa, EGR.tempC, EGR.maxShare * open);

export const egr: PartModel = {
  id: 'egr',
  kind: 'actuator',
  pins: motorPins,
  wiring: motorWiring,
  controls: [{ id: 'command', min: 0, max: 100, step: 1, start: 50, decimals: 0 }],
  simulate(s) {
    const command = s.x.command / 100;
    const m = driveMotor(s, command, EGR.stuckAt);
    const running = s.key === 'running' && s.connected;
    const air = running ? egrAir(m.position) : 0;
    // The air mass meter gives the ECU a second opinion on how much exhaust really flows.
    const flowShort = air > egrAir(clamp(command, 0, 1)) * 1.06;
    const result: Result = !running
      ? { status: s.key === 'off' ? 'off' : 'waiting', value: null, code: null, healthy: true }
      : m.electrical !== 'ok'
        ? { status: m.electrical, value: null, code: 'P0403', healthy: false }
        : Math.abs(m.read - command) > 0.08
          ? { status: 'stuck', value: m.read * 100, code: command > m.read ? 'P0401' : null, healthy: false }
          : flowShort
            ? { status: 'lowflow', value: m.read * 100, code: 'P0401', healthy: false }
            : { status: command < 0.05 ? 'closed' : 'flowing', value: Math.abs(m.read * 100), code: null, healthy: true };
    return {
      state: s,
      volts: m.volts,
      els: m.els,
      periodS: running ? MOTOR.windowS : 0,
      viewS: 4,
      lanes: motorLanes(m),
      phys: { position: m.position, command, air, share: EGR.maxShare * m.position },
      motion: {},
      readouts: [
        { id: 'air', value: air, decimals: 1 },
        { id: 'flame', value: EGR.flameC - EGR.coolingC * EGR.maxShare * m.position, decimals: 0 },
        { id: 'actual', value: m.position * 100, decimals: 0, more: true },
        { id: 'duty', value: m.duty * 100, decimals: 0, more: true },
        { id: 'motorA', value: m.amps, decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'command', y: (c) => egrAir(c / 100), dot: (c) => c.phys.air, decimals: 0 },
  challenge: [
    (c) => c.state.fault === null && c.healthy && c.state.x.command === 0,
    (c) => c.state.fault === null && c.healthy && c.phys.air <= egrAir(0) * 0.7 && c.phys.air >= egrAir(0) * 0.67,
    (c) => c.state.fault === 'part' && c.status === 'stuck' && c.code === 'P0401',
  ],
};

/** Boost above atmospheric, kPa, for vane closing 0–1. Closing the vanes narrows the path, so gas hits the wheel faster. */
export const VGT = { stuckAt: 0.15, maxBoost: 250 } as const;
export const vgtBoost = (rpm: number, closed: number): number => Math.min(VGT.maxBoost, 150 * ((rpm / 4000) * (0.35 + 1.9 * closed)) ** 1.1);
export const vgtTarget = (rpm: number): number => Math.min(130, 60 + 0.06 * (rpm - 1000));

export const vgt: PartModel = {
  id: 'vgt',
  kind: 'actuator',
  pins: motorPins,
  wiring: motorWiring,
  controls: [
    { id: 'command', min: 0, max: 100, step: 1, start: 45, decimals: 0 },
    { id: 'rpm', min: 1000, max: 4000, step: 50, start: 1500, decimals: 0 },
  ],
  simulate(s) {
    const command = s.x.command / 100;
    const m = driveMotor(s, command, VGT.stuckAt);
    const running = s.key === 'running' && s.connected;
    const boost = running ? vgtBoost(s.x.rpm, m.position) : 0;
    const target = vgtTarget(s.x.rpm);
    const result: Result = !running
      ? { status: s.key === 'off' ? 'off' : 'waiting', value: null, code: null, healthy: true }
      : m.electrical !== 'ok'
        ? { status: m.electrical, value: boost, code: 'P0045', healthy: false }
        : boost < vgtBoost(s.x.rpm, command) * 0.85
          ? { status: 'under', value: boost, code: 'P0299', healthy: false }
          : boost > target + 40
            ? { status: 'over', value: boost, code: 'P0234', healthy: false }
            : { status: boost < target - 10 ? 'below' : boost > target + 10 ? 'above' : 'match', value: boost, code: null, healthy: true };
    return {
      state: s,
      volts: m.volts,
      els: m.els,
      periodS: running ? MOTOR.windowS : 0,
      viewS: 4,
      lanes: motorLanes(m),
      phys: { position: m.position, command, boost, flow: running ? s.x.rpm / 4000 : 0 },
      motion: {},
      readouts: [
        { id: 'target', value: target, decimals: 0 },
        { id: 'boost', value: boost, decimals: 0 },
        { id: 'actual', value: m.position * 100, decimals: 0, more: true },
        { id: 'read', value: Math.max(0, m.read * 100), decimals: 0, more: true },
        { id: 'duty', value: m.duty * 100, decimals: 0, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'command', y: (c, s) => vgtBoost(s.x.rpm, c / 100), dot: (c) => c.phys.boost, decimals: 0 },
  challenge: [
    (c) => c.state.fault === null && c.status === 'match' && c.state.x.rpm <= 1600,
    (c) => c.state.fault === null && c.status === 'over' && c.state.x.rpm >= 3400,
    (c) => c.state.fault === null && c.status === 'match' && c.state.x.rpm >= 3400,
  ],
};

// ── Rail metering valve ───────────────────────────────────────────────────
/** Normally open valve at the inlet of the high-pressure pump: more current closes it. */
export const METERING = {
  ohm: 3, henry: 8e-3, windowS: 0.01, pulses: 2, samples: 2000, tripA: 10,
  startA: 0.3, spanA: 1.5, blockedAt: 0.25, reliefBar: 1800,
} as const;
export const meteringOpen = (amps: number): number => 1 - clamp((amps - METERING.startA) / METERING.spanA, 0, 1);
export const meteringPressure = (open: number, rpm: number): number => Math.min(METERING.reliefBar, 200 + 1900 * open * (0.4 + (0.6 * rpm) / 3000));
export const meteringTarget = (rpm: number): number => 400 + 0.3 * rpm;

export const metering: PartModel = {
  id: 'metering',
  kind: 'actuator',
  pins: [
    { number: 1, role: 'supply' },
    { number: 2, role: 'signal', live: true, scale: 12, fromEcu: true },
  ],
  wiring: { pin: 2, rail: 'r12', groundPin: 2, ohm: 3 },
  controls: [
    { id: 'duty', min: 5, max: 70, step: 1, start: 31, decimals: 0 },
    { id: 'rpm', min: 800, max: 3500, step: 50, start: 2000, decimals: 0 },
  ],
  simulate(s) {
    const M = METERING;
    const running = s.key === 'running' && s.connected;
    const wires = [...harness(metering, s), RL('s1', 's2', M.ohm, M.henry), R('e1', 'r12', 0.05)];
    const circuits: El[][] = [
      [...wires, R('e2', 'r12', 100000)],
      [...wires, R('e2', '0', 0.05)],
      [...wires, V('e2', 'r12', 0.7, 0.05)], // diode in the ECU carries the coil current round
    ];
    const duty = s.x.duty / 100;
    let tripped = false;
    let last = 0;
    const { volts, amps } = run({
      circuits,
      samples: M.samples,
      dt: M.windowS / M.samples,
      settle: 3,
      step: (i, now) => {
        if (last === 1 && now.volts('e2') / 0.05 > M.tripA) tripped = true;
        const on = ((i / M.samples) * M.pulses) % 1 < duty;
        last = !running || tripped ? 0 : on ? 1 : now.amps[0] > 0.005 && s.fault !== 'short-ground' && s.fault !== 'open' ? 2 : 0;
        return { circuit: last };
      },
    });
    const coil = running ? mean(amps[0]) : 0;
    const open = meteringOpen(coil);
    const passing = s.fault === 'part' ? Math.min(open, M.blockedAt) : open;
    const pressure = running ? meteringPressure(passing, s.x.rpm) : 0;
    const target = meteringTarget(s.x.rpm);
    const offFrom = Math.floor(((duty + 1) / 2 / M.pulses) * M.samples);
    const heldLow = volts.e2[offFrom] < 6;
    const nothing = Math.max(...wireAmps(metering, s, volts, 2)) < 0.05;
    const result: Result = !running
      ? { status: s.key === 'off' ? 'off' : 'waiting', value: null, code: null, healthy: true }
      : tripped || nothing || heldLow
        ? { status: tripped ? 'short' : nothing ? 'open' : 'grounded', value: pressure, code: 'P0090', healthy: false }
        : pressure < meteringPressure(open, s.x.rpm) * 0.75
          ? { status: 'starved', value: pressure, code: 'P0087', healthy: false }
          : { status: pressure < target * 0.93 ? 'below' : pressure > target * 1.07 ? 'above' : 'match', value: pressure, code: null, healthy: true };
    return {
      state: s,
      volts,
      els: circuits[0],
      periodS: running ? M.windowS : 0,
      viewS: 4,
      lanes: [
        { id: 'control', unit: 'V', table: volts.e2 },
        { id: 'current', unit: 'A', table: amps[0] },
      ],
      phys: { open, passing, pressure, blocked: s.fault === 'part' ? 1 : 0, flow: running ? passing * (0.4 + (0.6 * s.x.rpm) / 3000) : 0 },
      motion: {},
      readouts: [
        { id: 'target', value: target, decimals: 0 },
        { id: 'pressure', value: pressure, decimals: 0 },
        { id: 'coilA', value: coil, decimals: 2, more: true },
        { id: 'opening', value: open * 100, decimals: 0, more: true },
        { id: 'coil', value: M.ohm, decimals: 1, more: true },
      ],
      ...result,
    };
  },
  curve: {
    x: 'duty',
    y: (d, s) => meteringPressure(meteringOpen(((d / 100) * 12 - (1 - d / 100) * 0.7) / (METERING.ohm + 0.3)), s.x.rpm),
    dot: (c) => c.phys.pressure,
    decimals: 0,
  },
  challenge: [
    (c) => c.state.fault === null && c.status === 'match' && c.state.x.rpm <= 1200,
    (c) => c.state.fault === null && c.status === 'match' && c.state.x.rpm >= 3000,
    (c) => c.state.fault === 'open',
  ],
};
