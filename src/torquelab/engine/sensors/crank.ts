/**
 * Crankshaft position sensor on a 60-2 wheel: magnetics, circuit, meter and
 * ECU decoding.
 *
 * Everything the page shows comes from one compiled revolution: voltages at
 * each point of the circuit for every 0.1° of crank angle. The drawing, the
 * scope, the multimeter and the ECU all read those same tables, so they
 * cannot disagree.
 */
export type CrankType = 'inductive' | 'hall';
export type KeyState = 'off' | 'on' | 'running';
export type CrankFault =
  | 'open-signal'
  | 'open-supply'
  | 'open-ground'
  | 'short-ground'
  | 'short-supply'
  | 'high-resistance-ground'
  | 'broken-tooth';

export interface CrankState {
  type: CrankType;
  /** Engine speed when running, rpm */
  rpm: number;
  gapMm: number;
  key: KeyState;
  connected: boolean;
  fault: CrankFault | null;
}

export const WHEEL = { positions: 60, missing: 2, pitchDeg: 6, brokenTooth: 30 } as const;
export const TEETH = WHEEL.positions - WHEEL.missing;
/** Centre of the gap: halfway between the last tooth and the first */
export const GAP_CENTRE_DEG = 351;

/** Example circuit. Typical teaching values. */
export const CRANK = {
  supplyV: 5,
  /** Inductive coil resistance, Ω */
  coilOhm: 900,
  /** ECU input resistance across the inductive sensor, Ω */
  inputOhm: 10000,
  /** Peak coil voltage at the reference speed and gap, V */
  refPeakV: 5,
  refRpm: 800,
  refGapMm: 1,
  /** Coil voltage falls by e for every extra … mm of gap */
  coilGapDecayMm: 0.8,
  /** Swing the ECU needs before it trusts a zero crossing, V */
  armV: 0.35,
  /** Field at the Hall chip falls by e for every extra … mm of gap */
  hallGapDecayMm: 2.2,
  /** Hall switching thresholds as a share of the field from a tooth at the reference gap */
  hallOn: 0.55,
  hallOff: 0.4,
  /** ECU pull-up on the Hall signal, and the sensor's output transistor when on, Ω */
  pullUpOhm: 2200,
  onOhm: 20,
  /** Current the Hall sensor itself draws, A */
  sensorA: 0.01,
  /** Below this supply the Hall sensor stops working, V */
  minSupplyV: 3,
  goodGroundOhm: 0.1,
  badGroundOhm: 150,
  /** ECU logic thresholds on the Hall signal, V */
  logicLowV: 1.5,
  logicHighV: 3.5,
} as const;

/** Table resolution: samples per degree and per revolution */
export const PER_DEG = 10;
export const SAMPLES = 360 * PER_DEG;

const SIGMA = 1.3; // ° — how sharply a tooth concentrates the field
const wrapDeg = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Sample index for a crank angle in degrees. */
export const indexAt = (deg: number): number => mod(Math.round(deg * PER_DEG), SAMPLES);

/** Magnetic flux through the sensor tip and its slope per degree. 1 = tooth centred, reference gap. */
export function wheelFlux(deg: number, brokenTooth: boolean): { flux: number; slope: number } {
  let flux = 0;
  let slope = 0;
  const near = Math.round(mod(deg, 360) / WHEEL.pitchDeg);
  for (let j = near - 2; j <= near + 2; j++) {
    const tooth = mod(j, WHEEL.positions);
    if (tooth >= TEETH) continue;
    const height = brokenTooth && tooth === WHEEL.brokenTooth ? 0 : 1;
    const d = wrapDeg(deg - tooth * WHEEL.pitchDeg);
    const g = height * Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
    flux += g;
    slope -= (g * d) / (SIGMA * SIGMA);
  }
  return { flux, slope };
}

interface WheelTables {
  flux: Float32Array;
  slope: Float32Array;
}
const wheelCache = new Map<boolean, WheelTables>();
function wheelTables(broken: boolean): WheelTables {
  let t = wheelCache.get(broken);
  if (!t) {
    t = { flux: new Float32Array(SAMPLES), slope: new Float32Array(SAMPLES) };
    for (let i = 0; i < SAMPLES; i++) {
      const w = wheelFlux(i / PER_DEG, broken);
      t.flux[i] = w.flux;
      t.slope[i] = w.slope;
    }
    wheelCache.set(broken, t);
  }
  return t;
}

/** Steepest slope of an ordinary tooth, used to scale the coil voltage. */
const REF_SLOPE = (() => {
  let m = 0;
  for (let i = 0; i < 6 * PER_DEG; i++) m = Math.max(m, Math.abs(wheelFlux(60 + i / PER_DEG, false).slope));
  return m;
})();

/** Peak coil voltage from an ordinary tooth, V: rises with speed, falls with gap. */
export function coilPeakV(rpm: number, gapMm: number): number {
  return CRANK.refPeakV * (rpm / CRANK.refRpm) * Math.exp(-(gapMm - CRANK.refGapMm) / CRANK.coilGapDecayMm);
}

/** Field a passing tooth makes at the Hall chip, relative to the reference gap. */
export const hallField = (gapMm: number): number => Math.exp(-(gapMm - CRANK.refGapMm) / CRANK.hallGapDecayMm);

// ── Circuit ───────────────────────────────────────────────────────────────
/**
 * Places a probe can touch. `h…` is the harness side of the connector, `s…`
 * the sensor side; plugged in, the two sides are the same point.
 */
export type NodeId = 'h1' | 'h2' | 'h3' | 's1' | 's2' | 's3' | 'chassis';
type Region = 'car' | 'sensor' | null;

interface Node {
  v: Float32Array;
  /** Which circuit the point belongs to. Points in different regions, or null, have no path between them. */
  region: Region;
}

export interface CrankCycle {
  state: CrankState;
  /** Speed the wheel is actually turning at, rpm */
  rpm: number;
  flux: Float32Array;
  /** Hall chip output transistor on (tooth present) */
  hallOn: Uint8Array;
  /** Signal arriving at the ECU, V */
  ecu: Float32Array;
  nodes: Record<NodeId, Node>;
  decoded: Decoded;
}

/** Pins used by each sensor: Hall 1 supply, 2 signal, 3 ground. Inductive 1 signal, 2 return. */
export const signalPin = (type: CrankType): 1 | 2 => (type === 'hall' ? 2 : 1);

export function compileCrank(state: CrankState): CrankCycle {
  const { type, gapMm, key, connected, fault } = state;
  const rpm = key === 'running' ? state.rpm : 0;
  const powered = key !== 'off';
  const wheel = wheelTables(fault === 'broken-tooth');
  const table = () => new Float32Array(SAMPLES);
  const ecu = table();
  const n: Record<NodeId, Node> = {
    h1: { v: table(), region: 'car' },
    h2: { v: table(), region: 'car' },
    h3: { v: table(), region: null },
    s1: { v: table(), region: null },
    s2: { v: table(), region: null },
    s3: { v: table(), region: null },
    chassis: { v: table(), region: 'car' },
  };
  const hallOn = new Uint8Array(SAMPLES);
  const groundOhm = fault === 'high-resistance-ground' ? CRANK.badGroundOhm : CRANK.goodGroundOhm;

  // Hall switching needs history: go round once to settle, then record.
  const field = hallField(gapMm);
  let on = false;
  for (let i = 0; i < 2 * SAMPLES; i++) {
    const b = field * wheel.flux[i % SAMPLES];
    if (b > CRANK.hallOn) on = true;
    else if (b < CRANK.hallOff) on = false;
    hallOn[i % SAMPLES] = on ? 1 : 0;
  }

  if (type === 'hall') {
    const supply = powered ? CRANK.supplyV : 0;
    n.h3.region = 'car';
    if (fault === 'open-supply') n.h1.region = null;
    if (fault === 'open-signal') n.h2.region = null;
    // With no ground wire, pin 3 is only held by the sensor above it.
    if (fault === 'open-ground' && !(connected && powered)) n.h3.region = null;

    const total = CRANK.pullUpOhm + CRANK.onOhm;
    const pullUpReaches = fault !== 'open-signal';
    const fed = powered && connected && fault !== 'open-supply' && fault !== 'open-ground';
    const idleGround = fed ? CRANK.sensorA * groundOhm : 0;
    // Transistor on: pull-up current joins the sensor's own current in the ground wire.
    const onGround = (groundOhm * (CRANK.sensorA + (pullUpReaches ? supply / total : 0))) / (1 + (pullUpReaches ? groundOhm / total : 0));
    const alive = fed && supply - onGround >= CRANK.minSupplyV;

    for (let i = 0; i < SAMPLES; i++) {
      const low = alive && hallOn[i] === 1;
      const ground = !connected ? 0 : fault === 'open-ground' ? supply : low ? onGround : idleGround;
      let pin = low ? ground + ((supply - ground) * CRANK.onOhm) / total : supply;
      let atEcu = pin;
      if (fault === 'open-signal') {
        pin = low ? ground : 0;
        atEcu = supply; // the pull-up inside the ECU has nothing to pull against
      } else if (fault === 'short-ground') pin = atEcu = 0;
      else if (fault === 'short-supply') pin = atEcu = supply;
      ecu[i] = atEcu;
      n.h1.v[i] = supply;
      n.h2.v[i] = pin;
      n.h3.v[i] = ground;
    }
  } else {
    const scale = (coilPeakV(rpm, gapMm) || 0) / REF_SLOPE;
    const loop = CRANK.coilOhm + CRANK.inputOhm + groundOhm;
    if (!connected) {
      n.s1.region = n.s2.region = 'sensor';
      if (fault === 'open-signal') n.h1.region = null;
      if (fault === 'open-ground') n.h2.region = null;
    }
    for (let i = 0; i < SAMPLES; i++) {
      const emf = -wheel.slope[i] * scale; // V = −N·dΦ/dt
      const shorted = fault === 'short-ground' ? 0 : fault === 'short-supply' && powered ? CRANK.supplyV : null;
      if (!connected) {
        n.s1.v[i] = emf;
        n.h1.v[i] = ecu[i] = shorted ?? 0;
      } else if (shorted !== null) {
        // The short holds the signal wire; what is left drives current round the coil.
        n.h1.v[i] = ecu[i] = shorted;
        n.h2.v[i] = ((shorted - emf) * groundOhm) / (CRANK.coilOhm + groundOhm);
      } else if (fault === 'open-signal') {
        n.h1.v[i] = emf; // the coil still makes its voltage; it just never arrives
      } else if (fault === 'open-ground') {
        n.h2.v[i] = -emf;
      } else {
        const amps = emf / loop;
        n.h1.v[i] = ecu[i] = amps * CRANK.inputOhm;
        n.h2.v[i] = -amps * groundOhm;
      }
    }
  }
  if (connected) {
    n.s1 = n.h1;
    n.s2 = n.h2;
    n.s3 = n.h3;
  }
  return { state, rpm, flux: wheel.flux, hallOn, ecu, nodes: n, decoded: decode(ecu, type, rpm) };
}

// ── What the ECU makes of the signal ──────────────────────────────────────
export type CrankStatus =
  /** Engine not turning, so no signal is expected */
  | 'waiting'
  | 'synchronised'
  /** Pulses arrive but the pattern isn't 58 teeth and one gap */
  | 'irregular'
  | 'no-signal';

export interface Decoded {
  status: CrankStatus;
  /** Speed the ECU calculates, rpm; null when it can't trust the signal */
  rpm: number | null;
  /** Pulses counted in one revolution */
  pulses: number;
  code: 'P0335' | 'P0336' | null;
}

/** Tooth pulses the ECU input stage picks out in one settled revolution, as crank angles. */
export function detectPulses(signal: Float32Array, type: CrankType): number[] {
  const pulses: number[] = [];
  let armed = false;
  for (let i = 0; i < 2 * SAMPLES; i++) {
    const v = signal[i % SAMPLES];
    let pulse = false;
    if (type === 'hall') {
      if (v > CRANK.logicHighV) armed = true;
      else if (armed && v < CRANK.logicLowV) pulse = true;
    } else if (v < -CRANK.armV) armed = true;
    else if (armed && v >= 0) pulse = true;
    if (pulse) {
      armed = false;
      if (i >= SAMPLES) pulses.push((i - SAMPLES) / PER_DEG);
    }
  }
  return pulses;
}

export function decode(signal: Float32Array, type: CrankType, rpm: number): Decoded {
  if (rpm <= 0) return { status: 'waiting', rpm: null, pulses: 0, code: null };
  const at = detectPulses(signal, type);
  if (at.length < 2) return { status: 'no-signal', rpm: null, pulses: at.length, code: 'P0335' };
  const spacing = at.map((d, i) => mod(at[(i + 1) % at.length] - d, 360));
  const normal = [...spacing].sort((a, b) => a - b)[Math.floor(spacing.length / 2)];
  const gaps = spacing.filter((s) => s > 2.5 * normal && s < 3.6 * normal).length;
  const regular = spacing.filter((s) => s > 0.7 * normal && s < 1.35 * normal).length;
  if (at.length !== TEETH || gaps !== 1 || regular !== TEETH - 1) return { status: 'irregular', rpm: null, pulses: at.length, code: 'P0336' };
  // One tooth spacing takes normal / (6 · rpm) seconds; the ECU works back from that time.
  const toothS = normal / (6 * rpm);
  return { status: 'synchronised', rpm: 60 / (WHEEL.positions * toothS), pulses: at.length, code: null };
}

// ── Multimeter ────────────────────────────────────────────────────────────
export type MeterMode = 'dcv' | 'acv' | 'hz' | 'ohm';
export type MeterNote =
  | 'no-path'
  | 'powered'
  | 'hall-ohm'
  | 'ecu-internal'
  | 'parallel'
  | 'same-point'
  | null;

export interface MeterReading {
  /** Number on the display; null shows OL (no reading) */
  value: number | null;
  note: MeterNote;
}

/** Voltage between two probes at one instant, V. No path between them reads 0. */
export function probeVoltage(cy: CrankCycle, red: NodeId, black: NodeId, index: number): number {
  const a = cy.nodes[red];
  const b = cy.nodes[black];
  return a.region === null || a.region !== b.region ? 0 : a.v[index] - b.v[index];
}

/** One revolution of the voltage between two probes, for the scope. */
export function probeTable(cy: CrankCycle, red: NodeId, black: NodeId): Float32Array {
  return Float32Array.from({ length: SAMPLES }, (_, i) => probeVoltage(cy, red, black, i));
}

export function readMeter(cy: CrankCycle, mode: MeterMode, red: NodeId, black: NodeId, deg: number): MeterReading {
  if (mode === 'ohm') return readOhms(cy.state, red, black);
  const same = cy.nodes[red] === cy.nodes[black];
  if (same) return { value: 0, note: 'same-point' };
  const a = cy.nodes[red];
  const b = cy.nodes[black];
  const noPath = a.region === null || a.region !== b.region;
  const note: MeterNote = noPath ? 'no-path' : null;
  if (cy.rpm === 0) return { value: mode === 'dcv' ? probeVoltage(cy, red, black, indexAt(deg)) : 0, note };
  const t = probeTable(cy, red, black);
  let mean = 0;
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of t) {
    mean += v / SAMPLES;
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  if (mode === 'dcv') return { value: mean, note };
  if (mode === 'acv') {
    let sq = 0;
    for (const v of t) sq += (v - mean) ** 2 / SAMPLES;
    return { value: Math.sqrt(sq), note };
  }
  // Frequency: count upward crossings of the middle, as a counter does.
  if (hi - lo < 0.2) return { value: 0, note };
  const upper = mean + (hi - mean) * 0.2;
  const lower = mean + (lo - mean) * 0.2;
  let count = 0;
  let below = false;
  for (let i = 0; i < 2 * SAMPLES; i++) {
    const v = t[i % SAMPLES];
    if (v < lower) below = true;
    else if (below && v > upper) {
      below = false;
      if (i >= SAMPLES) count++;
    }
  }
  return { value: (count * cy.rpm) / 60, note };
}

/** Resistance between two probes, Ω. Only meaningful with the circuit switched off. */
function readOhms(s: CrankState, red: NodeId, black: NodeId): MeterReading {
  if (red === black || (s.connected && red.slice(1) === black.slice(1))) return { value: 0, note: 'same-point' };
  if (s.key !== 'off') return { value: null, note: 'powered' };
  const side = (id: NodeId) => (id === 'chassis' ? 'c' : s.connected ? 'h' : id[0]);
  const pin = (id: NodeId) => (id === 'chassis' ? 0 : Number(id[1]));
  const [a, b] = [red, black];
  const pins = [pin(a), pin(b)].sort();
  const onSensor = side(a) === 's' || side(b) === 's';
  const hall = s.type === 'hall';

  if (onSensor) {
    if (side(a) !== side(b)) return { value: null, note: 'no-path' };
    return hall ? { value: null, note: 'hall-ohm' } : { value: CRANK.coilOhm, note: null };
  }

  const groundPin = hall ? 3 : 2;
  const signal = signalPin(s.type);
  const groundOhm =
    s.fault === 'open-ground' ? null : s.fault === 'high-resistance-ground' ? CRANK.badGroundOhm : CRANK.goodGroundOhm;
  if (pins[0] === 0 && pins[1] === groundPin) return { value: groundOhm, note: groundOhm === null ? 'no-path' : null };
  const toGround = pins.includes(signal) && (pins.includes(0) || pins.includes(groundPin));
  if (toGround && s.fault === 'short-ground') {
    const extra = pins.includes(groundPin) ? groundOhm : 0;
    return extra === null ? { value: null, note: 'no-path' } : { value: 0.3 + extra, note: null };
  }
  if (hall && pins.includes(1) && pins.includes(2) && s.fault === 'short-supply') return { value: 0.3, note: null };
  if (hall) return s.connected ? { value: null, note: 'hall-ohm' } : { value: null, note: 'ecu-internal' };
  // Inductive, signal to return or chassis.
  const ecuPath = s.fault === 'open-signal' ? null : CRANK.inputOhm + (pins.includes(0) ? 0 : (groundOhm ?? Infinity));
  if (!s.connected) return ecuPath === null || !Number.isFinite(ecuPath) ? { value: null, note: 'no-path' } : { value: ecuPath, note: 'ecu-internal' };
  if (pins[0] === 0) {
    const viaCoil = groundOhm === null ? null : CRANK.coilOhm + groundOhm;
    return parallel(viaCoil, ecuPath);
  }
  return parallel(CRANK.coilOhm, ecuPath);
}

function parallel(a: number | null, b: number | null): MeterReading {
  const g = [a, b].reduce<number>((sum, r) => sum + (r === null || !Number.isFinite(r) ? 0 : 1 / r), 0);
  return g === 0 ? { value: null, note: 'no-path' } : { value: 1 / g, note: 'parallel' };
}

/** Lowest and highest voltage in a table. */
export function swing(t: Float32Array): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const v of t) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}

/** How much slower the drawing runs than the engine, so teeth can be followed by eye. */
export function visualSlowdown(rpm: number): number {
  if (rpm <= 0) return 1;
  const exact = (6 * rpm) / (12 * Math.sqrt(rpm / 100));
  const mag = 10 ** Math.max(0, Math.floor(Math.log10(exact)) - 1);
  return Math.max(1, Math.round(exact / mag) * mag);
}
