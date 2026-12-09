/**
 * SI unit conversions for the clutch lesson. Every calculation in `clutch.ts`
 * takes and returns base SI units (N, m, m², Pa, N·m, rad/s, W); these helpers
 * convert user-facing units at the boundary, exactly once.
 */

export const LENGTH_TO_M = { m: 1, mm: 1e-3, cm: 1e-2 } as const;
export type LengthUnit = keyof typeof LENGTH_TO_M;

export const AREA_TO_M2 = { 'm²': 1, 'mm²': 1e-6, 'cm²': 1e-4 } as const;
export type AreaUnit = keyof typeof AREA_TO_M2;

export const FORCE_TO_N = { N: 1, kN: 1e3 } as const;
export type ForceUnit = keyof typeof FORCE_TO_N;

/** N/mm² and MPa are the same quantity: 1 N/mm² = 1 MPa = 10⁶ Pa. */
export const PRESSURE_TO_PA = { Pa: 1, kPa: 1e3, MPa: 1e6, 'N/mm²': 1e6, bar: 1e5 } as const;
export type PressureUnit = keyof typeof PRESSURE_TO_PA;

/** 1 N/mm = 1000 N/m. */
export const STIFFNESS_TO_N_PER_M = { 'N/m': 1, 'N/mm': 1e3, 'kN/m': 1e3 } as const;
export type StiffnessUnit = keyof typeof STIFFNESS_TO_N_PER_M;

export const TORQUE_TO_NM = { 'N·m': 1, 'kN·m': 1e3 } as const;
export type TorqueUnit = keyof typeof TORQUE_TO_NM;

export const toSI = {
  length: (v: number, u: LengthUnit) => v * LENGTH_TO_M[u],
  area: (v: number, u: AreaUnit) => v * AREA_TO_M2[u],
  force: (v: number, u: ForceUnit) => v * FORCE_TO_N[u],
  pressure: (v: number, u: PressureUnit) => v * PRESSURE_TO_PA[u],
  stiffness: (v: number, u: StiffnessUnit) => v * STIFFNESS_TO_N_PER_M[u],
  torque: (v: number, u: TorqueUnit) => v * TORQUE_TO_NM[u],
};

export const fromSI = {
  length: (v: number, u: LengthUnit) => v / LENGTH_TO_M[u],
  area: (v: number, u: AreaUnit) => v / AREA_TO_M2[u],
  force: (v: number, u: ForceUnit) => v / FORCE_TO_N[u],
  pressure: (v: number, u: PressureUnit) => v / PRESSURE_TO_PA[u],
  stiffness: (v: number, u: StiffnessUnit) => v / STIFFNESS_TO_N_PER_M[u],
  torque: (v: number, u: TorqueUnit) => v / TORQUE_TO_NM[u],
};

/** Shaft speed: rev/min → rad/s (ω = 2πN/60). */
export const rpmToRadPerSec = (rpm: number) => (2 * Math.PI * rpm) / 60;
export const radPerSecToRpm = (w: number) => (w * 60) / (2 * Math.PI);

/** A diameter is halved exactly once, here. */
export const diameterToRadius = (d: number) => d / 2;
export const radiusToDiameter = (r: number) => r * 2;
