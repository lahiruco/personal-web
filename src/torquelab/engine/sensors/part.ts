/** Shared frame for every Sensor Lab component except the crankshaft sensor: wiring, faults, meter. */
import { K, R, V, joined, ohmsBetween, solve, type El, type RunOptions } from './circuit';
import type { KeyState, MeterMode, MeterNote } from './crank';

export type PartFaultId = 'open' | 'short-ground' | 'short-supply' | 'resistance' | 'part';
export type PartNode = string; // 'h1' harness side, 's1' sensor side, '0' chassis
export type PartMeterMode = MeterMode | 'amp';

export interface PartState {
  /** Control positions by control id */
  x: Record<string, number>;
  key: KeyState;
  connected: boolean;
  fault: PartFaultId | null;
}

export interface Control {
  id: string;
  min: number;
  max: number;
  step: number;
  start: number;
  decimals: number;
}

export interface PartPin {
  number: number;
  role: 'supply' | 'signal' | 'ground';
  /** Drawn with its live voltage */
  live?: boolean;
  /** Volts that lift the drawn line by its full height */
  scale?: number;
  /** The ECU drives this wire, so its signal travels towards the component */
  fromEcu?: boolean;
  /** Leads to electronics, so resistance means nothing */
  electronic?: boolean;
}

/** Where each wiring fault sits. `part` faults are inside the component. */
export interface Wiring {
  /** Wire that breaks or shorts */
  pin: number;
  /** Rail the short to supply touches */
  rail: 'r5' | 'r12';
  /** Wire that corrodes, and by how much */
  groundPin: number;
  ohm: number;
}

export interface PartReadout {
  id: string;
  value: number | null;
  decimals: number;
  /** Advanced mode only */
  more?: boolean;
}
export interface PartLane {
  id: string;
  unit: 'V' | 'A';
  /** One period; a single sample when nothing changes */
  table: Float64Array;
}

export interface PartCycle {
  state: PartState;
  /** Voltage at every point over one period */
  volts: Record<string, Float64Array>;
  /** Circuit in its resting state, used to find paths and measure resistance */
  els: El[];
  /** Length of one recorded period, s. 0 when the signal is steady. */
  periodS: number;
  /** Seconds that period should take on screen */
  viewS: number;
  lanes: PartLane[];
  /** Values the drawing follows: positions, flows, temperatures */
  phys: Record<string, number>;
  /** Drawing values that change within the period */
  motion: Record<string, Float64Array>;
  readouts: PartReadout[];
  /** What the ECU concludes: ids looked up in the component's text */
  status: string;
  /** Main number on the ECU, null when it can't trust the signal */
  value: number | null;
  code: string | null;
  /** The ECU accepts the signal */
  healthy: boolean;
}

export interface PartModel {
  id: string;
  kind: 'sensor' | 'actuator';
  pins: PartPin[];
  wiring: Wiring;
  controls: Control[];
  /** The signal changes only when the control moves, so the bench records its history */
  steady?: boolean;
  /** Periods of the signal shown along the drawn wire */
  wireTurns?: number;
  simulate: (s: PartState) => PartCycle;
  curve: {
    /** Control on the X axis */
    x: string;
    /** Healthy output for a control position, other controls as they are */
    y: (x: number, s: PartState) => number;
    /** Output right now, faults included */
    dot: (c: PartCycle) => number;
    decimals: number;
    /** Points that describe the line well enough */
    points?: number;
  };
  /** "Check yourself" steps, solved in order by operating the bench */
  challenge: ((c: PartCycle) => boolean)[];
}

export const startState = (m: PartModel): PartState => ({
  x: Object.fromEntries(m.controls.map((c) => [c.id, c.start])),
  key: 'running',
  connected: true,
  fault: null,
});

// ── Wiring ────────────────────────────────────────────────────────────────
export const WIRE_OHM = 0.1;
const CONTACT_OHM = 0.01;
const SHORT_OHM = 0.3;

/** Rails, connector and wires, with the active wiring fault built in. */
export function harness(m: Pick<PartModel, 'pins' | 'wiring'>, s: PartState): El[] {
  const on = s.key !== 'off';
  const w = m.wiring;
  const els: El[] = [on ? V('r5', '0', 5, 0.05) : R('r5', '0', 10000), on ? V('r12', '0', 12, 0.02) : R('r12', '0', 10000)];
  for (const { number: p } of m.pins) {
    // Air leaks almost nothing, but it keeps a disconnected pin in the circuit so it can still be probed.
    els.push(...['s', 'h', 'e'].map((side) => R(`${side}${p}`, '0', 1e11)));
    if (s.connected) els.push(R(`s${p}`, `h${p}`, CONTACT_OHM));
    const bad = s.fault === 'resistance' && p === w.groundPin;
    if (!(s.fault === 'open' && p === w.pin)) els.push(R(`h${p}`, `e${p}`, bad ? w.ohm : WIRE_OHM));
  }
  if (s.fault === 'short-ground') els.push(R(`h${w.pin}`, '0', SHORT_OHM));
  if (s.fault === 'short-supply') els.push(R(`h${w.pin}`, w.rail, SHORT_OHM));
  return els;
}

/** Current along a wire from the component towards the ECU, A. */
export function wireAmps(m: Pick<PartModel, 'wiring'>, s: PartState, volts: Record<string, Float64Array>, pin: number): Float64Array {
  const h = volts[`h${pin}`];
  const e = volts[`e${pin}`];
  if (s.fault === 'open' && pin === m.wiring.pin) return new Float64Array(h.length);
  const ohm = s.fault === 'resistance' && pin === m.wiring.groundPin ? m.wiring.ohm : WIRE_OHM;
  return h.map((v, i) => (v - e[i]) / ohm);
}

/** A three-wire sensor whose output is a share of its supply: 1 supply, 2 ground, 3 signal. */
export function ratiometric(share: number): El[] {
  return [
    R('s1', 's2', 625),
    K('s3', 's2', 's1', 's2', share, 100),
    R('e1', 'r5', 0.05),
    R('e2', '0', 0.01),
    R('e3', '0', 47000),
  ];
}

export const steady = (els: El[]) => solve({ circuits: [els], samples: 1, dt: Infinity }).volts;
export const run = (o: RunOptions) => solve(o);
export const one = (v: number) => Float64Array.of(v);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const mean = (t: Float64Array): number => t.reduce((a, b) => a + b, 0) / t.length;
/** Value of a table at a position 0–1 through its period. */
export const sample = (t: Float64Array, turn: number): number => t[Math.min(t.length - 1, Math.floor((turn - Math.floor(turn)) * t.length))];
export function range(t: ArrayLike<number>): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < t.length; i++) {
    if (t[i] < min) min = t[i];
    if (t[i] > max) max = t[i];
  }
  return { min, max };
}

// ── Meter ─────────────────────────────────────────────────────────────────
/** Voltage between two probes over one period. */
export function partProbe(c: PartCycle, red: PartNode, black: PartNode): Float64Array {
  if (!joined(c.els, red, black)) return one(0);
  const a = c.volts[red];
  const b = c.volts[black];
  return a.map((v, i) => v - b[i]);
}

export interface PartReading {
  value: number | null;
  note: MeterNote;
}

export function readPart(m: PartModel, c: PartCycle, mode: PartMeterMode, red: PartNode, black: PartNode): PartReading {
  if (mode === 'amp') {
    // A clamp goes round one wire: the one the + probe is on.
    if (red === '0') return { value: 0, note: 'no-path' };
    // Like a real clamp meter it shows the average; the scope shows the shape.
    return { value: Math.abs(mean(wireAmps(m, c.state, c.volts, Number(red.slice(1))))), note: null };
  }
  const { connected, key } = c.state;
  if (red === black || (connected && red.slice(1) === black.slice(1) && red !== '0' && black !== '0')) return { value: 0, note: 'same-point' };
  if (mode === 'ohm') {
    if (key !== 'off') return { value: null, note: 'powered' };
    const pins = [red, black].filter((n) => n !== '0');
    const reaches = pins.some((n) => (connected || n[0] === 's') && m.pins.find((p) => p.number === Number(n.slice(1)))?.electronic);
    const groundOnly = pins.every((n) => m.pins.find((p) => p.number === Number(n.slice(1)))?.role === 'ground');
    if (reaches && !groundOnly) return { value: null, note: 'hall-ohm' };
    const ohm = ohmsBetween(c.els, red, black);
    if (!Number.isFinite(ohm)) return { value: null, note: 'no-path' };
    return { value: ohm, note: ohm < 1 ? null : pins.every((n) => n[0] === 'h') && !connected ? 'ecu-internal' : connected ? 'parallel' : null };
  }
  const t = partProbe(c, red, black);
  const note: MeterNote = joined(c.els, red, black) ? null : 'no-path';
  const avg = mean(t);
  if (mode === 'dcv') return { value: avg, note };
  if (mode === 'acv') return { value: Math.sqrt(t.reduce((q, v) => q + (v - avg) ** 2, 0) / t.length), note };
  const { min, max } = range(t);
  if (c.periodS === 0 || max - min < 0.2) return { value: 0, note };
  const upper = avg + (max - avg) * 0.2;
  const lower = avg + (min - avg) * 0.2;
  let below = false;
  let count = 0;
  for (let i = 0; i < 2 * t.length; i++) {
    const v = t[i % t.length];
    if (v < lower) below = true;
    else if (below && v > upper) {
      below = false;
      if (i >= t.length) count++;
    }
  }
  return { value: count / c.periodS, note };
}
