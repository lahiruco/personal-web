/**
 * Small circuit solver for the Sensor Lab.
 *
 * Each component is described as resistors, sources and coils between named
 * points. Faults change that circuit, never the answer, so voltages, meter
 * readings and ECU conclusions all come from the same solution.
 * '0' is chassis ground.
 */
export type El =
  | { t: 'R'; a: string; b: string; ohm: number }
  /** Source with internal resistance, a positive. `mod` scales it sample by sample. */
  | { t: 'V'; a: string; b: string; volts: number; ohm: number; mod?: Float64Array }
  /** Output that follows `gain` × the voltage between p and q (a ratiometric sensor output) */
  | { t: 'K'; a: string; b: string; p: string; q: string; gain: number; ohm: number }
  /** Coil: resistance and inductance in series */
  | { t: 'RL'; a: string; b: string; ohm: number; henry: number };

export const R = (a: string, b: string, ohm: number): El => ({ t: 'R', a, b, ohm });
export const V = (a: string, b: string, volts: number, ohm: number, mod?: Float64Array): El => ({ t: 'V', a, b, volts, ohm, mod });
export const K = (a: string, b: string, p: string, q: string, gain: number, ohm: number): El => ({ t: 'K', a, b, p, q, gain, ohm });
export const RL = (a: string, b: string, ohm: number, henry: number): El => ({ t: 'RL', a, b, ohm, henry });

/** Leak from every point to ground, S. Keeps a disconnected point defined. */
const LEAK = 1e-10;

function invert(m: Float64Array[]): Float64Array[] {
  const n = m.length;
  const a = m.map((row, i) => {
    const r = new Float64Array(2 * n);
    r.set(row);
    r[n + i] = 1;
    return r;
  });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    const d = a[c][c];
    for (let k = c; k < 2 * n; k++) a[c][k] /= d;
    for (let r = 0; r < n; r++) {
      const f = a[r][c];
      if (r === c || f === 0) continue;
      for (let k = c; k < 2 * n; k++) a[r][k] -= f * a[c][k];
    }
  }
  return a.map((r) => r.slice(n));
}

const points = (els: El[]) => els.flatMap((e) => (e.t === 'K' ? [e.a, e.b, e.p, e.q] : [e.a, e.b]));

function conductance(els: El[], at: Map<string, number>, lOverDt: (h: number) => number): Float64Array[] {
  const n = at.size;
  const g = Array.from({ length: n }, () => new Float64Array(n));
  const add = (r: string, c: string, v: number) => {
    const i = at.get(r);
    const j = at.get(c);
    if (i !== undefined && j !== undefined) g[i][j] += v;
  };
  for (let i = 0; i < n; i++) g[i][i] += LEAK;
  for (const e of els) {
    const s = 1 / (e.t === 'RL' ? e.ohm + lOverDt(e.henry) : e.ohm);
    add(e.a, e.a, s);
    add(e.b, e.b, s);
    add(e.a, e.b, -s);
    add(e.b, e.a, -s);
    if (e.t === 'K') {
      add(e.a, e.p, -s * e.gain);
      add(e.a, e.q, s * e.gain);
      add(e.b, e.p, s * e.gain);
      add(e.b, e.q, -s * e.gain);
    }
  }
  return g;
}

const index = (names: string[]) => new Map([...new Set(names)].filter((p) => p !== '0').map((p, i) => [p, i]));

export interface StepInput {
  /** Coil currents just before this step, A */
  amps: number[];
  /** Voltage at a point just before this step */
  volts: (point: string) => number;
}
export interface RunOptions {
  /** Circuit for each switching state. All must contain the same coils in the same order. */
  circuits: El[][];
  samples: number;
  dt: number;
  /** Times to run round the period before recording */
  settle?: number;
  /** Chooses the switching state for a sample; `emf` is a voltage made by a moving armature in the first coil */
  step?: (i: number, now: StepInput) => { circuit: number; emf?: number };
}
export interface Solution {
  volts: Record<string, Float64Array>;
  amps: Float64Array[];
}

/** One switching state, prepared so that each sample needs only a few multiplications. */
function prepare(els: El[], at: Map<string, number>, lOverDt: (h: number) => number) {
  const inv = invert(conductance(els, at, lOverDt));
  const n = at.size;
  /** Voltage at every point for 1 A pushed in at a and out at b */
  const push = (a: string, b: string) => {
    const ia = at.get(a);
    const ib = at.get(b);
    return Float64Array.from({ length: n }, (_, r) => (ia === undefined ? 0 : inv[r][ia]) - (ib === undefined ? 0 : inv[r][ib]));
  };
  // Sources that never change are added up once.
  const fixed = new Float64Array(n);
  const moving: { col: Float64Array; amp: number; mod: Float64Array }[] = [];
  const coils: { col: Float64Array; ia: number; ib: number; l: number; ohm: number }[] = [];
  for (const e of els) {
    if (e.t === 'V') {
      const col = push(e.a, e.b);
      const amp = e.volts / e.ohm;
      if (e.mod) moving.push({ col, amp, mod: e.mod });
      else for (let r = 0; r < n; r++) fixed[r] += col[r] * amp;
    } else if (e.t === 'RL') {
      const l = lOverDt(e.henry);
      coils.push({ col: push(e.a, e.b), ia: at.get(e.a) ?? -1, ib: at.get(e.b) ?? -1, l, ohm: e.ohm + l });
    }
  }
  return { fixed, moving, coils };
}

export function solve({ circuits, samples, dt, settle = 0, step }: RunOptions): Solution {
  const at = index(circuits.flatMap(points));
  const n = at.size;
  const lOverDt = (h: number) => (Number.isFinite(dt) ? h / dt : 0);
  const ready: (ReturnType<typeof prepare> | undefined)[] = circuits.map(() => undefined);
  const tables = Array.from({ length: n }, () => new Float64Array(samples));
  const count = circuits[0].filter((e) => e.t === 'RL').length;
  const amps = Array.from({ length: count }, () => new Float64Array(samples));
  const x = new Float64Array(n);
  const add = (col: Float64Array, amp: number) => {
    for (let r = 0; r < n; r++) x[r] += col[r] * amp;
  };
  const now: StepInput = {
    amps: Array.from({ length: count }, () => 0),
    volts: (p) => {
      const i = at.get(p);
      return i === undefined ? 0 : x[i];
    },
  };

  for (let pass = 0; pass <= settle; pass++) {
    for (let i = 0; i < samples; i++) {
      const { circuit, emf = 0 } = step ? step(i, now) : { circuit: 0 };
      const { fixed, moving, coils } = (ready[circuit] ??= prepare(circuits[circuit], at, lOverDt));
      const before = now.amps;
      const push = (c: number) => coils[c].l * before[c] - (c === 0 ? emf : 0);
      x.set(fixed);
      for (const m of moving) add(m.col, m.amp * m.mod[i]);
      for (let c = 0; c < count; c++) add(coils[c].col, -push(c) / coils[c].ohm);
      now.amps = coils.map((k, c) => ((k.ia < 0 ? 0 : x[k.ia]) - (k.ib < 0 ? 0 : x[k.ib]) + push(c)) / k.ohm);
      if (pass === settle) {
        for (let k = 0; k < n; k++) tables[k][i] = x[k];
        for (let c = 0; c < count; c++) amps[c][i] = now.amps[c];
      }
    }
  }
  const volts: Record<string, Float64Array> = { '0': new Float64Array(samples) };
  at.forEach((k, p) => (volts[p] = tables[k]));
  return { volts, amps };
}

/** Voltages with nothing changing. */
export function solveDc(els: El[]): Record<string, number> {
  const s = solve({ circuits: [els], samples: 1, dt: Infinity });
  return Object.fromEntries(Object.entries(s.volts).map(([k, v]) => [k, v[0]]));
}

/** What an ohmmeter reads between two points of an unpowered circuit, Ω. Infinity when there is no path. */
export function ohmsBetween(els: El[], a: string, b: string): number {
  if (a === b) return 0;
  const dead = els.map((e) => (e.t === 'V' || e.t === 'K' ? R(e.a, e.b, e.ohm) : e));
  const v = solveDc([...dead, { t: 'V', a, b, volts: 1e7, ohm: 1e7 }]); // 1 A through a very stiff source
  const drop = (v[a] ?? 0) - (v[b] ?? 0);
  const ohm = drop / (1 - drop / 1e7);
  return ohm > 5e6 || ohm < 0 ? Infinity : ohm;
}

/** Whether two points belong to one circuit. */
export function joined(els: El[], a: string, b: string): boolean {
  const seen = new Set([a]);
  const queue = [a];
  while (queue.length) {
    const p = queue.pop();
    for (const e of els) {
      if (e.t !== 'RL' && e.ohm > 5e6) continue;
      const next = e.a === p ? e.b : e.b === p ? e.a : null;
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.has(b);
}
