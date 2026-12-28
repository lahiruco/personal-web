/** Flow through a common-rail injector nozzle (Bernoulli). Pure functions. */
import { DIESEL_DENSITY } from '../simulation/physics';

/** A typical passenger-car solenoid injector nozzle. */
export const NOZZLE = {
  holes: 7,
  holeDiameterMm: 0.13,
  /** Discharge coefficient of each hole */
  cd: 0.7,
  /** Time from the ECU's pulse to the needle lifting, ms */
  openingDelayMs: 0.12,
  /** Gas pressure in the cylinder during injection, bar */
  cylinderBar: 60,
} as const;

/** Speed of the fuel leaving the nozzle holes (Bernoulli), m/s */
export function sprayVelocityMs(railBar: number): number {
  const dp = Math.max(0, railBar - NOZZLE.cylinderBar) * 1e5;
  return Math.sqrt((2 * dp) / DIESEL_DENSITY);
}

/** Fuel delivered by one injection of the given pulse length, mg */
export function injectedMassMg(railBar: number, pulseMs: number): number {
  const area = NOZZLE.holes * Math.PI * ((NOZZLE.holeDiameterMm / 2) * 1e-3) ** 2;
  const kgPerS = NOZZLE.cd * area * DIESEL_DENSITY * sprayVelocityMs(railBar);
  return kgPerS * 1e6 * (Math.max(0, pulseMs - NOZZLE.openingDelayMs) / 1000);
}

/** Pulse length needed for a fuel quantity at a rail pressure, ms */
export function pulseForMassMs(railBar: number, fuelMg: number): number {
  const perMs = injectedMassMg(railBar, NOZZLE.openingDelayMs + 1);
  return perMs > 0 ? NOZZLE.openingDelayMs + Math.max(0, fuelMg) / perMs : Infinity;
}
