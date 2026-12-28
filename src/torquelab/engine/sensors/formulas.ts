/**
 * Sensor and actuator formulas used by the Sensor Lab.
 *
 * Pure functions with SI-friendly units documented on each argument. The
 * component values are typical teaching values for example parts, not data
 * for any real product.
 */
const KELVIN = 273.15;

// ── Temperature ───────────────────────────────────────────────────────────
export const NTC = { r25: 2057, b: 3500, pullUp: 2200, supply: 5 } as const;

/** NTC thermistor resistance, Ω, at a temperature in °C. */
export function ntcResistance(tempC: number): number {
  return NTC.r25 * Math.exp(NTC.b * (1 / (tempC + KELVIN) - 1 / 298.15));
}

/** Voltage at the middle of a pull-up divider with the sensor to ground. */
export function dividerVoltage(sensorOhm: number, pullUpOhm: number = NTC.pullUp, supply: number = NTC.supply): number {
  if (!Number.isFinite(sensorOhm)) return supply; // open circuit
  return (supply * sensorOhm) / (sensorOhm + pullUpOhm);
}

export const ntcVoltage = (tempC: number): number => dividerVoltage(ntcResistance(tempC));

/** PT200 platinum resistance, Ω, at a temperature in °C (0 °C and above). */
export function pt200Resistance(tempC: number): number {
  return 200 * (1 + 3.9083e-3 * tempC - 5.775e-7 * tempC ** 2);
}

// ── Pressure ──────────────────────────────────────────────────────────────
/** Example 20–300 kPa absolute manifold pressure sensor, V. */
export const mapVoltage = (kPa: number): number => 0.5 + (4 * (kPa - 20)) / 280;

/** Example 0–2000 bar rail pressure sensor, V. */
export const railVoltage = (bar: number): number => 0.5 + (4 * bar) / 2000;

// ── Speed ─────────────────────────────────────────────────────────────────
/** Tooth-position frequency of a 60-position wheel, Hz. Holds outside the gap. */
export const crankToothHz = (rpm: number): number => (60 * rpm) / 60;

/** Pulses per second averaged over a whole turn of a 60-2 wheel. */
export const crankPulsesPerSecond = (rpm: number): number => (58 * rpm) / 60;

/** Wheel-speed sensor frequency, Hz. */
export function wheelSpeedHz(kmh: number, teeth = 48, circumferenceM = 1.95): number {
  return (teeth * (kmh / 3.6)) / circumferenceM;
}

// ── Air ───────────────────────────────────────────────────────────────────
/** Air density, kg/m³. */
export const airDensity = (kPa: number, tempC: number): number => (kPa * 1000) / (287 * (tempC + KELVIN));

/** Fresh air drawn by an unthrottled four-stroke, g/s. `egrShare` is the share of the charge replaced by exhaust gas. */
export function dieselAirflowGs(rpm: number, kPa: number, tempC: number, egrShare = 0, displacementL = 1.984, ve = 0.85): number {
  return ve * (displacementL / 1000) * (rpm / 120) * airDensity(kPa, tempC) * (1 - egrShare) * 1000;
}

// ── Oxygen ────────────────────────────────────────────────────────────────
/** Zirconia cell voltage (Nernst), V. Oxygen as partial pressures in the same unit. */
export function nernstVoltage(tempC: number, exhaustO2: number, referenceO2 = 0.209): number {
  return ((8.314462618 * (tempC + KELVIN)) / (4 * 96485.33212)) * Math.log(referenceO2 / exhaustO2);
}

// ── Distance ──────────────────────────────────────────────────────────────
export const speedOfSound = (tempC: number): number => 331.3 + 0.606 * tempC;

/** Echo time for an obstacle, s. */
export const echoTime = (distanceM: number, tempC: number): number => (2 * distanceM) / speedOfSound(tempC);

/** Distance worked out from an echo time, m. */
export const echoDistance = (seconds: number, tempC: number): number => (speedOfSound(tempC) * seconds) / 2;

// ── Actuators ─────────────────────────────────────────────────────────────
/** Coil current after switch-on, A. */
export function solenoidCurrent(t: number, volts: number, ohm: number, henry: number): number {
  return t <= 0 ? 0 : (volts / ohm) * (1 - Math.exp((-ohm * t) / henry));
}

/** Average voltage of a PWM output. */
export const pwmAverage = (duty: number, supply: number): number => Math.min(1, Math.max(0, duty)) * supply;
