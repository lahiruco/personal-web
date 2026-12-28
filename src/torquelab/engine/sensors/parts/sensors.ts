/** Phase 1 sensors: what each one does electrically, and what the ECU makes of it. Typical teaching values. */
import { NTC, airDensity, dieselAirflowGs, mapVoltage, nernstVoltage, ntcResistance, railVoltage, wheelSpeedHz } from '../formulas';
import { R, V, solveDc } from '../circuit';
import { clamp, harness, mean, range, ratiometric, run, steady, type PartCycle, type PartModel } from '../part';

type Result = Pick<PartCycle, 'status' | 'value' | 'code' | 'healthy'>;
const ok = (status: string, value: number): Result => ({ status, value, code: null, healthy: true });
const bad = (status: string, code: string): Result => ({ status, value: null, code, healthy: false });
/** Fields shared by every sensor whose signal is a steady voltage. */
const still = { periodS: 0, viewS: 0, motion: {} };

// ── Coolant temperature ───────────────────────────────────────────────────
/** An aged NTC reads high in resistance, so the ECU sees colder coolant. */
export const ECT = { agedFactor: 1.6, lowV: 0.1, highV: 4.85 } as const;

export function ntcTemperature(volts: number): number {
  const ohm = (NTC.pullUp * volts) / (NTC.supply - volts);
  return 1 / (Math.log(ohm / NTC.r25) / NTC.b + 1 / 298.15) - 273.15;
}

export const ect: PartModel = {
  id: 'ect',
  kind: 'sensor',
  steady: true,
  pins: [
    { number: 1, role: 'signal', live: true, scale: 5 },
    { number: 2, role: 'ground' },
  ],
  wiring: { pin: 1, rail: 'r5', groundPin: 2, ohm: 150 },
  controls: [{ id: 'temp', min: -20, max: 120, step: 1, start: 20, decimals: 0 }],
  simulate(s) {
    const temp = s.x.temp;
    const ohm = ntcResistance(temp) * (s.fault === 'part' ? ECT.agedFactor : 1);
    const els = [...harness(ect, s), R('s1', 's2', ohm), R('e1', 'r5', NTC.pullUp), R('e2', '0', 0.01)];
    const volts = steady(els);
    const v = volts.e1[0];
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : v < ECT.lowV
          ? bad('low', 'P0117')
          : v > ECT.highV
            ? bad('high', 'P0118')
            : ((t) => ok(t < 60 ? 'cold' : t < 100 ? 'warm' : 'hot', t))(ntcTemperature(v));
    return {
      ...still,
      state: s,
      volts,
      els,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e1 }],
      phys: { temp, ohm },
      readouts: [
        { id: 'signal', value: v, decimals: 2 },
        { id: 'ohm', value: ohm, decimals: 0, more: true },
        { id: 'true', value: temp, decimals: 0, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'temp', y: (t) => solveDc([V('a', '0', 5, NTC.pullUp), R('a', '0', ntcResistance(t))]).a, dot: (c) => c.volts.e1[0], decimals: 1 },
  challenge: [
    (c) => c.state.fault === null && c.state.x.temp >= 78 && c.state.x.temp <= 82,
    (c) => c.state.fault === 'open' && c.status === 'high',
    (c) => c.state.fault === 'short-ground' && c.status === 'low',
  ],
};

// ── Three-wire pressure sensors ───────────────────────────────────────────
const LOW_V = 0.25;
const HIGH_V = 4.75;

const sensorPins: PartModel['pins'] = [
  { number: 1, role: 'supply', electronic: true },
  { number: 2, role: 'ground', electronic: true },
  { number: 3, role: 'signal', live: true, scale: 5, electronic: true },
];

/** Boost pressure: 20–300 kPa absolute. With the engine off the manifold is at atmospheric pressure. */
export const ATMOSPHERE = 100;
export const map: PartModel = {
  id: 'map',
  kind: 'sensor',
  steady: true,
  pins: sensorPins,
  wiring: { pin: 3, rail: 'r5', groundPin: 2, ohm: 150 },
  controls: [{ id: 'pressure', min: 30, max: 290, step: 5, start: 180, decimals: 0 }],
  simulate(s) {
    const actual = s.key === 'running' ? s.x.pressure : ATMOSPHERE;
    const felt = s.fault === 'part' ? ATMOSPHERE : actual;
    const els = [...harness(map, s), ...ratiometric(mapVoltage(felt) / 5)];
    const volts = steady(els);
    const v = volts.e3[0];
    const read = 20 + ((v - 0.5) / 4) * 280;
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : v < LOW_V
          ? bad('low', 'P0237')
          : v > HIGH_V
            ? bad('high', 'P0238')
            : ok(s.key === 'on' ? 'atmospheric' : read < 120 ? 'light' : 'boost', read);
    return {
      ...still,
      state: s,
      volts,
      els,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e3 }],
      phys: { pressure: actual, felt, bend: (felt - 20) / 280 },
      readouts: [
        { id: 'signal', value: v, decimals: 2 },
        { id: 'true', value: actual, decimals: 0, more: true },
        { id: 'supply', value: volts.h1[0] - volts.h2[0], decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'pressure', y: mapVoltage, dot: (c) => c.volts.e3[0], decimals: 1 },
  challenge: [
    (c) => c.state.fault === 'resistance' && c.state.key === 'running',
    (c) => c.state.fault === 'resistance' && c.state.key === 'on',
    (c) => c.state.fault === null && c.state.key === 'on',
  ],
};

/** Rail pressure sensor. A diaphragm strained past its limit no longer returns to zero. */
export const RAIL_STRAIN_V = 0.3;
export const rail: PartModel = {
  id: 'rail',
  kind: 'sensor',
  steady: true,
  pins: sensorPins,
  wiring: { pin: 3, rail: 'r5', groundPin: 2, ohm: 150 },
  controls: [{ id: 'pressure', min: 0, max: 1800, step: 20, start: 300, decimals: 0 }],
  simulate(s) {
    const actual = s.key === 'running' ? s.x.pressure : 0;
    const els = [...harness(rail, s), ...ratiometric((railVoltage(actual) + (s.fault === 'part' ? RAIL_STRAIN_V : 0)) / 5)];
    const volts = steady(els);
    const v = volts.e3[0];
    const read = Math.max(0, ((v - 0.5) / 4) * 2000);
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : v < LOW_V
          ? bad('low', 'P0192')
          : v > HIGH_V
            ? bad('high', 'P0193')
            : ok(s.key === 'on' ? (read > 60 ? 'offset' : 'rest') : read < 200 ? 'building' : 'control', read);
    return {
      ...still,
      state: s,
      volts,
      els,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e3 }],
      phys: { pressure: actual, bend: actual / 1800 + (s.fault === 'part' ? 0.12 : 0) },
      readouts: [
        { id: 'signal', value: v, decimals: 2 },
        { id: 'true', value: actual, decimals: 0, more: true },
        { id: 'supply', value: volts.h1[0] - volts.h2[0], decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'pressure', y: railVoltage, dot: (c) => c.volts.e3[0], decimals: 1 },
  challenge: [
    (c) => c.state.fault === null && c.volts.e3[0] >= 2.45 && c.volts.e3[0] <= 2.55,
    (c) => c.state.fault === 'part' && c.state.key === 'on',
  ],
};

// ── Air mass ──────────────────────────────────────────────────────────────
/** Example hot-film output: 1 V with no flow, rising with the square root of flow, below 1 V in reverse. */
export const MAF = { zeroV: 1, gain: 0.3, dirty: 0.7, tempC: 20, samples: 600, low: 0.3, high: 4.9 } as const;
export const mafVoltage = (gs: number, seen = 1): number => clamp(MAF.zeroV + Math.sign(gs) * MAF.gain * Math.sqrt(Math.abs(gs) * seen), 0.1, 4.95);
export const mafFlow = (v: number): number => Math.sign(v - MAF.zeroV) * ((v - MAF.zeroV) / MAF.gain) ** 2;

export const maf: PartModel = {
  id: 'maf',
  kind: 'sensor',
  pins: [
    { number: 1, role: 'supply', electronic: true },
    { number: 2, role: 'ground', electronic: true },
    { number: 3, role: 'signal', live: true, scale: 5, electronic: true },
  ],
  wiring: { pin: 3, rail: 'r5', groundPin: 2, ohm: 10 },
  controls: [
    { id: 'rpm', min: 800, max: 4000, step: 50, start: 1500, decimals: 0 },
    { id: 'pulse', min: 0, max: 140, step: 5, start: 30, decimals: 0 },
  ],
  simulate(s) {
    const running = s.key === 'running';
    const rpm = running ? s.x.rpm : 0;
    const calc = dieselAirflowGs(rpm, ATMOSPHERE, MAF.tempC);
    const n = MAF.samples;
    // Two intake pulses per turn on four cylinders; the record holds two pulses.
    const flow = Float64Array.from({ length: n }, (_, i) => calc * (1 + (s.x.pulse / 100) * Math.sin((4 * Math.PI * i) / n)));
    const seen = s.fault === 'part' ? MAF.dirty : 1;
    const alive = s.key !== 'off' && s.connected ? 1 : 0;
    const drive = flow.map((g) => alive * mafVoltage(g, seen));
    const els = [
      ...harness(maf, s),
      R('s1', 's2', 200),
      V('s3', 's2', 1, 100, drive),
      R('e1', 'r12', 0.05),
      R('e2', '0', 0.01),
      R('e3', '0', 100000),
    ];
    const { volts } = run({ circuits: [els], samples: n, dt: Infinity });
    const v = mean(volts.e3);
    const read = mean(volts.e3.map(mafFlow));
    const ratio = calc > 0 ? read / calc : 1;
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : v < MAF.low
          ? bad('low', 'P0102')
          : v > MAF.high
            ? bad('high', 'P0103')
            : !running
              ? ok('still', Math.max(0, read))
              : ratio < 0.8
                ? { status: 'under', value: read, code: 'P0101', healthy: false }
                : ratio > 1.25
                  ? { status: 'over', value: read, code: 'P0101', healthy: false }
                  : ok('match', read);
    return {
      state: s,
      volts,
      els,
      periodS: rpm > 0 ? 60 / rpm : 0,
      viewS: 4,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e3 }],
      phys: { flow: calc, dirty: s.fault === 'part' ? 1 : 0, powered: alive },
      motion: { flow },
      readouts: [
        { id: 'signal', value: v, decimals: 2 },
        { id: 'calculated', value: calc, decimals: 1 },
        { id: 'density', value: airDensity(ATMOSPHERE, MAF.tempC), decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: {
    x: 'rpm',
    y: (rpm) => mafVoltage(dieselAirflowGs(rpm, ATMOSPHERE, MAF.tempC)),
    dot: (c) => mean(c.volts.e3),
    decimals: 1,
  },
  challenge: [
    (c) => c.state.fault === null && c.state.x.pulse > 100 && range(c.motion.flow).min < 0,
    (c) => c.state.fault === 'part' && c.state.key === 'running' && c.status === 'under',
  ],
};

// ── Accelerator pedal ─────────────────────────────────────────────────────
/** Two potentiometer tracks. Track 2 gives half the voltage of track 1. */
export const PEDAL = { rest: 0.15, span: 0.64, trackOhm: 2000, wornFrom: 35, wornTo: 45, mismatchV: 0.25 } as const;
const track = (pedal: number, share: number) => (PEDAL.rest + (PEDAL.span * pedal) / 100) * share;

export const app: PartModel = {
  id: 'app',
  kind: 'sensor',
  steady: true,
  pins: [
    { number: 1, role: 'supply' },
    { number: 2, role: 'ground' },
    { number: 3, role: 'signal', live: true, scale: 5 },
    { number: 4, role: 'supply' },
    { number: 5, role: 'ground' },
    { number: 6, role: 'signal', live: true, scale: 5 },
  ],
  wiring: { pin: 3, rail: 'r5', groundPin: 2, ohm: 300 },
  controls: [{ id: 'pedal', min: 0, max: 100, step: 1, start: 30, decimals: 0 }],
  simulate(s) {
    const pedal = s.x.pedal;
    const onWorn = s.fault === 'part' && pedal >= PEDAL.wornFrom && pedal <= PEDAL.wornTo;
    const pot = (sup: number, gnd: number, sig: number, share: number, wiper: number) => {
      const r = track(pedal, share);
      const w = `w${sig}`;
      return [R(`s${sup}`, w, (1 - r) * PEDAL.trackOhm), R(w, `s${gnd}`, r * PEDAL.trackOhm), R(w, `s${sig}`, wiper)];
    };
    const els = [
      ...harness(app, s),
      ...pot(1, 2, 3, 1, onWorn ? 1e6 : 10),
      ...pot(4, 5, 6, 0.5, 10),
      ...[1, 4].map((p) => R(`e${p}`, 'r5', 0.05)),
      ...[2, 5].map((p) => R(`e${p}`, '0', 0.01)),
      ...[3, 6].map((p) => R(`e${p}`, '0', 100000)),
    ];
    const volts = steady(els);
    const a = volts.e3[0];
    const b = volts.e6[0];
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : a < 0.3
          ? bad('low', 'P2122')
          : a > HIGH_V
            ? bad('high', 'P2123')
            : Math.abs(a - 2 * b) > PEDAL.mismatchV
              ? bad('mismatch', 'P2138')
              : ((p) => ok(p < 3 ? 'released' : 'drive', p))(clamp(((a / 5 - PEDAL.rest) / PEDAL.span) * 100, 0, 100));
    return {
      ...still,
      state: s,
      volts,
      els,
      lanes: [
        { id: 'track1', unit: 'V', table: volts.e3 },
        { id: 'track2', unit: 'V', table: volts.e6 },
      ],
      phys: { pedal, worn: s.fault === 'part' ? 1 : 0 },
      readouts: [
        { id: 'track1', value: a, decimals: 2 },
        { id: 'track2', value: b, decimals: 2 },
        { id: 'difference', value: a - 2 * b, decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'pedal', y: (p) => 5 * track(p, 1), dot: (c) => c.volts.e3[0], decimals: 1 },
  challenge: [
    (c) => c.state.fault === 'part' && c.healthy && c.state.x.pedal < PEDAL.wornFrom,
    (c) => c.state.fault === 'part' && !c.healthy,
    (c) => c.state.fault === 'part' && c.healthy && c.state.x.pedal > PEDAL.wornTo,
  ],
};

// ── Active wheel speed ────────────────────────────────────────────────────
/** Current-output sensor: 7 mA between poles, 14 mA on a pole, read across a resistor in the ECU. */
export const WHEEL_SPEED = { poles: 48, circumferenceM: 1.95, senseOhm: 115, lowA: 0.007, highA: 0.014, samples: 4800, dirtyPoles: 5 } as const;
const seriesOhm = (amp: number) => 12 / amp - WHEEL_SPEED.senseOhm - 0.3;

export const wheel: PartModel = {
  id: 'wheel',
  kind: 'sensor',
  pins: [
    { number: 1, role: 'supply', electronic: true },
    { number: 2, role: 'signal', live: true, scale: 2.4, electronic: true },
  ],
  wiring: { pin: 2, rail: 'r12', groundPin: 2, ohm: 150 },
  wireTurns: 0.125,
  controls: [
    { id: 'speed', min: 5, max: 150, step: 1, start: 50, decimals: 0 },
    { id: 'slip', min: 0, max: 100, step: 5, start: 0, decimals: 0 },
  ],
  simulate(s) {
    const { poles, samples, circumferenceM, senseOhm } = WHEEL_SPEED;
    const wheelKmh = s.x.speed * (1 - s.x.slip / 100);
    const circuit = (amp: number) => [...harness(wheel, s), R('s1', 's2', seriesOhm(amp)), R('e1', 'r12', 0.05), R('e2', '0', senseOhm)];
    const turning = wheelKmh > 0;
    const onPole = Float64Array.from({ length: samples }, (_, i) => {
      const at = (i / samples) * poles;
      const damaged = s.fault === 'part' && at >= poles - WHEEL_SPEED.dirtyPoles;
      return turning && !damaged && at % 1 < 0.5 ? 1 : 0;
    });
    const circuits = [circuit(WHEEL_SPEED.lowA), circuit(WHEEL_SPEED.highA)];
    const { volts } = run({ circuits, samples: turning ? samples : 1, dt: Infinity, step: (i) => ({ circuit: onPole[i] }) });
    const mA = volts.e2.map((v) => (v / senseOhm) * 1000);
    const { min, max } = range(mA);
    let pulses = 0;
    for (let i = 0; i < mA.length; i++) if (mA[i] > 10 && mA[(i + mA.length - 1) % mA.length] <= 10) pulses++;
    const read = wheelKmh * (pulses / poles);
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : max < 3
          ? bad('low', 'C0035')
          : min > 20
            ? bad('high', 'C0035')
            : pulses > 0 && pulses < poles
              ? { status: 'pattern', value: read, code: 'C0035', healthy: false }
              : pulses === 0
                ? ok('locked', 0)
                : ok(read < s.x.speed * 0.8 ? 'slipping' : 'rolling', read);
    const periodS = turning ? circumferenceM / (wheelKmh / 3.6) : 0;
    return {
      state: s,
      volts,
      els: circuits[0],
      periodS,
      // Slow enough to follow single poles, still faster at higher speed.
      viewS: turning ? 60 / Math.sqrt(Math.max(1, wheelKmh / 5)) : 0,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e2 }],
      phys: { speed: s.x.speed, wheelKmh, dirty: s.fault === 'part' ? 1 : 0 },
      motion: { onPole },
      readouts: [
        { id: 'current', value: max, decimals: 1 },
        { id: 'vehicle', value: s.x.speed, decimals: 0 },
        { id: 'frequency', value: wheelSpeedHz(wheelKmh), decimals: 0, more: true },
        { id: 'signal', value: max * senseOhm * 1e-3, decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: { x: 'speed', y: (v, s) => wheelSpeedHz(v * (1 - s.x.slip / 100)), dot: (c) => wheelSpeedHz(c.value ?? 0), decimals: 0 },
  challenge: [
    (c) => c.state.fault === null && c.status === 'rolling' && c.state.x.speed >= 80,
    (c) => c.state.fault === null && c.status === 'slipping' && c.state.x.speed >= 80,
    (c) => c.state.fault === null && c.status === 'locked' && c.state.x.speed >= 80,
  ],
};

// ── Zirconia oxygen sensor ────────────────────────────────────────────────
export const O2 = { biasV: 0.45, inputOhm: 1e6, heaterOhm: 6, workingC: 300, leakO2: 0.02, outsideO2: 0.209 } as const;

/** Oxygen left in the exhaust for a mixture, as a share of pressure. Rich exhaust has almost none at the hot surface. */
export function exhaustOxygen(lambda: number): number {
  const lean = (l: number) => Math.log10((O2.outsideO2 * (l - 1)) / l);
  const rich = (l: number) => -19 - 10 * (1 - l);
  if (lambda >= 1.005) return 10 ** lean(lambda);
  if (lambda <= 0.995) return 10 ** rich(lambda);
  const f = (lambda - 0.995) / 0.01;
  return 10 ** (rich(0.995) * (1 - f) + lean(1.005) * f);
}
/** The ceramic only conducts oxygen ions when hot, so a cold cell has a huge internal resistance. */
export const zirconiaOhm = (tempC: number): number => Math.min(1e9, 200 * Math.exp(14000 * (1 / (tempC + 273.15) - 1 / 873.15)));

export const o2: PartModel = {
  id: 'o2',
  kind: 'sensor',
  steady: true,
  pins: [
    { number: 1, role: 'supply' },
    { number: 2, role: 'ground' },
    { number: 3, role: 'signal', live: true, scale: 1, electronic: true },
    { number: 4, role: 'ground', electronic: true },
  ],
  wiring: { pin: 3, rail: 'r5', groundPin: 4, ohm: 150 },
  controls: [
    { id: 'lambda', min: 0.85, max: 1.15, step: 0.01, start: 1.02, decimals: 2 },
    { id: 'temp', min: 50, max: 800, step: 10, start: 600, decimals: 0 },
  ],
  simulate(s) {
    const { lambda, temp } = s.x;
    const running = s.key === 'running';
    const oxygen = running ? Math.min(O2.outsideO2, exhaustOxygen(lambda) + (s.fault === 'part' ? O2.leakO2 : 0)) : O2.outsideO2;
    const cell = nernstVoltage(temp, oxygen, O2.outsideO2);
    const circuit = (bias: number) => [
      ...harness(o2, s),
      V('s3', 's4', cell, zirconiaOhm(temp)),
      R('s1', 's2', O2.heaterOhm),
      R('e1', 'r12', 0.05),
      R('e2', '0', running ? 0.05 : 1e8),
      s.key === 'off' ? R('e3', '0', O2.inputOhm) : V('e3', '0', bias, O2.inputOhm),
      R('e4', '0', 0.01),
    ];
    const els = circuit(O2.biasV);
    const volts = steady(els);
    const v = volts.e3[0];
    // The ECU nudges its own bias. If the signal follows, nothing is driving the wire.
    const follows = (solveDc(circuit(O2.biasV * 2)).e3 - v) / O2.biasV > 0.3;
    const result: Result =
      s.key === 'off'
        ? { status: 'off', value: null, code: null, healthy: true }
        : !running
          ? { status: 'waiting', value: null, code: null, healthy: true }
          : v < 0.015
            ? bad('low', 'P0131')
            : v > 1.1
              ? bad('high', 'P0132')
              : follows
                ? temp >= O2.workingC + 50
                  ? bad('silent', 'P0134')
                  : { status: 'cold', value: null, code: null, healthy: true }
                : ok(v > O2.biasV ? 'rich' : 'lean', v);
    return {
      ...still,
      state: s,
      volts,
      els,
      lanes: [{ id: 'signal', unit: 'V', table: volts.e3 }],
      phys: { lambda, temp, oxygen: Math.log10(oxygen), ions: clamp(cell, 0, 1) * clamp((temp - 250) / 250, 0, 1), leak: s.fault === 'part' ? 1 : 0 },
      readouts: [
        { id: 'signal', value: v, decimals: 2 },
        { id: 'temp', value: temp, decimals: 0 },
        { id: 'cell', value: cell, decimals: 3, more: true },
        { id: 'oxygen', value: oxygen * 100, decimals: 2, more: true },
      ],
      ...result,
    };
  },
  curve: {
    x: 'lambda',
    y: (l, s) => {
      const e = nernstVoltage(s.x.temp, exhaustOxygen(l), O2.outsideO2);
      const ohm = zirconiaOhm(s.x.temp);
      return (e * O2.inputOhm + O2.biasV * ohm) / (O2.inputOhm + ohm);
    },
    dot: (c) => c.volts.e3[0],
    decimals: 1,
  },
  challenge: [
    (c) => c.state.fault === null && c.status === 'rich',
    (c) => c.state.fault === null && c.status === 'cold',
    (c) => c.state.fault === 'part' && c.status === 'lean' && c.state.x.lambda < 1,
  ],
};

