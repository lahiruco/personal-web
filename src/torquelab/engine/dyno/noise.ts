/**
 * Seeded measurement noise. A dyno reading = true value + sensor error; the
 * error comes from a deterministic generator so the same seed always gives
 * the same run. The engine itself is never affected.
 */
import type { NoiseConfig } from './types';

/** mulberry32: small, fast, deterministic 32-bit PRNG → [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface NoiseSource {
  /** Multiplier for a torque reading (1 when noise is off) */
  torque(): number;
  /** Offset for a speed reading, rpm (0 when noise is off) */
  speed(): number;
}

export function createNoise(cfg: NoiseConfig): NoiseSource {
  if (!cfg.enabled) return { torque: () => 1, speed: () => 0 };
  const rand = mulberry32(cfg.seed);
  // Box–Muller: two uniforms → one standard normal.
  const gauss = () => {
    const u = Math.max(1e-12, rand());
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return {
    torque: () => 1 + (gauss() * cfg.torquePct) / 100,
    speed: () => gauss() * cfg.speedRpm,
  };
}
