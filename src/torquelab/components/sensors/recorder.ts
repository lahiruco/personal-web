const STEP = 1 / 60;
const SIZE = 780; // 13 s, a little more than the scope shows

/** Remembers the last seconds of slow signals, so a change can travel along the wire and across the scope. */
export class Recorder {
  private rows = new Map<string, Float32Array>();
  private head = 0;
  private spare = 0;

  /** Move time on by some seconds with these values present. */
  advance(seconds: number, values: Record<string, number>) {
    this.spare += seconds;
    const steps = Math.min(SIZE, Math.floor(this.spare / STEP));
    this.spare -= Math.floor(this.spare / STEP) * STEP;
    for (const [key, v] of Object.entries(values)) {
      let row = this.rows.get(key);
      if (!row) this.rows.set(key, (row = new Float32Array(SIZE).fill(v)));
      for (let k = 1; k <= steps; k++) row[(this.head + k) % SIZE] = v;
      if (steps === 0) row[this.head] = v;
    }
    this.head = (this.head + steps) % SIZE;
  }
  /** Step back in time. */
  rewind(seconds: number) {
    this.head = (this.head - Math.round(seconds / STEP) + SIZE) % SIZE;
  }
  at(key: string, ago: number): number {
    const row = this.rows.get(key);
    if (!row) return 0;
    return row[(this.head - Math.min(SIZE - 2, Math.max(0, Math.round(ago / STEP))) + SIZE) % SIZE];
  }
  clone(): Recorder {
    const r = new Recorder();
    this.rows.forEach((v, k) => r.rows.set(k, v.slice()));
    r.head = this.head;
    return r;
  }
}
