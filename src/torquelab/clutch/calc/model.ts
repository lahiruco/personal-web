/**
 * Interactive clutch model: physics readouts and drawing layout, as pure
 * functions of the controls. The SVG components only draw what these return.
 */
import { annularArea, averagePressure, frictionForce, meanRadiusUniformPressure, meanRadiusUniformWear, torqueCapacity, type PressureTheory } from './clutch';
import { SINGLE_PLATE_INTERFACES } from './interfaces';

export interface ModelControls {
  /** Facing outer diameter, mm */
  doMm: number;
  /** Facing inner diameter, mm */
  diMm: number;
  /** Full spring clamping force when engaged, N */
  W: number;
  mu: number;
  theory: PressureTheory;
  /** 0 = fully disengaged (pedal down), 1 = fully engaged (pedal up) */
  engagement: number;
}

export const MODEL_DEFAULTS: Omit<ModelControls, 'engagement'> = { doMm: 250, diMm: 150, W: 4000, mu: 0.3, theory: 'uniformWear' };

export const MODEL_LIMITS = {
  doMm: { min: 180, max: 430, step: 5 },
  diMm: { min: 80, gap: 20, step: 5 },
  W: { min: 0, max: 10000, step: 100 },
  mu: { min: 0.1, max: 0.6, step: 0.01 },
} as const;

/** Keeps Di at least `gap` mm below Do so the annulus stays valid. */
export function clampInner(doMm: number, diMm: number): number {
  return Math.max(MODEL_LIMITS.diMm.min, Math.min(diMm, doMm - MODEL_LIMITS.diMm.gap));
}

export type EngagementState = 'engaged' | 'slipping' | 'disengaged';

export function engagementState(e: number): EngagementState {
  if (e >= 0.999) return 'engaged';
  if (e <= 0.001) return 'disengaged';
  return 'slipping';
}

export interface ModelReadouts {
  ro: number; // m
  ri: number; // m
  rm: number; // m, selected theory
  rmPressure: number;
  rmWear: number;
  area: number; // m², one face
  /** Clamping force actually applied at this engagement, N */
  wApplied: number;
  /** Limiting friction per interface, N */
  fLimit: number;
  n: number;
  /** Torque capacity at this engagement, N·m */
  torque: number;
  /** Average pressure, Pa */
  pressure: number;
}

/**
 * Teaching simplification: the clamping force is taken as proportional to
 * engagement (W_applied = e·W). Real release characteristics are non-linear.
 */
export function modelReadouts(c: ModelControls): ModelReadouts {
  const di = clampInner(c.doMm, c.diMm);
  const ro = c.doMm / 2000;
  const ri = di / 2000;
  const rmPressure = meanRadiusUniformPressure(ro, ri);
  const rmWear = meanRadiusUniformWear(ro, ri);
  const rm = c.theory === 'uniformPressure' ? rmPressure : rmWear;
  const e = Math.min(1, Math.max(0, c.engagement));
  const wApplied = c.W * e;
  const area = annularArea(ro, ri);
  const n = SINGLE_PLATE_INTERFACES;
  return {
    ro,
    ri,
    rm,
    rmPressure,
    rmWear,
    area,
    wApplied,
    fLimit: frictionForce(c.mu, wApplied),
    n,
    torque: torqueCapacity(n, c.mu, wApplied, rm),
    pressure: averagePressure(wApplied, area),
  };
}

// ── Side-view (section) layout, in SVG px ───────────────────────────────────

/** px per mm of radius in the section view. */
export const SECTION_SCALE = 0.72;
/** Finger-tip travel from engaged to fully released, px (exaggerated so the gaps are visible). */
const TIP_TRAVEL = 30;

export interface Pt {
  x: number;
  /** Height above the shaft axis, px */
  h: number;
}

export interface SectionLayout {
  RO: number;
  RI: number;
  flywheelFaceX: number;
  flywheelTop: number;
  /** Left face of the disc's left facing */
  discX: number;
  /** Left (friction) face of the pressure plate */
  ppX: number;
  ppTop: number;
  ppBottom: number;
  coverTop: number;
  pivot: Pt;
  rim: Pt;
  tip: Pt;
  /** Left face of the release bearing */
  bearingX: number;
  facing: number;
  carrier: number;
  /** Gap opened at each interface, px (0 when engaged) */
  gap: number;
}

/**
 * The diaphragm spring is a straight lever through its pivot: pushing the
 * finger tip towards the flywheel swings the rim away from it, and the
 * pressure plate follows the rim. The disc floats to the middle of the gap.
 */
export function sectionLayout(doMm: number, diMm: number, engagement: number): SectionLayout {
  const e = Math.min(1, Math.max(0, engagement));
  const RO = (doMm / 2) * SECTION_SCALE;
  const RI = (clampInner(doMm, diMm) / 2) * SECTION_SCALE;
  const flywheelFaceX = 118;
  const facing = 8;
  const carrier = 4;
  const discWidth = facing * 2 + carrier;
  const ppEngagedX = flywheelFaceX + discWidth;
  const ppWidth = 28;

  // Lever geometry when engaged
  const pivot: Pt = { x: ppEngagedX + ppWidth + 22, h: RO - 16 };
  const rim0: Pt = { x: ppEngagedX + ppWidth + 6, h: RO + 2 };
  const tip0: Pt = { x: pivot.x + 34, h: 30 };
  // Release: fingertip moves left by TIP_TRAVEL × (1 − e); rotate the lever about the pivot to match
  const tipTravel = TIP_TRAVEL * (1 - e);
  const tip: Pt = { x: tip0.x - tipTravel, h: tip0.h };
  const a0 = Math.atan2(tip0.h - pivot.h, tip0.x - pivot.x);
  const a1 = Math.atan2(tip.h - pivot.h, tip.x - pivot.x);
  const da = a1 - a0;
  const rimR = Math.hypot(rim0.x - pivot.x, rim0.h - pivot.h);
  const rimA0 = Math.atan2(rim0.h - pivot.h, rim0.x - pivot.x);
  const rim: Pt = { x: pivot.x + rimR * Math.cos(rimA0 + da), h: pivot.h + rimR * Math.sin(rimA0 + da) };
  const ppShift = Math.max(0, rim.x - rim0.x);
  const ppX = ppEngagedX + ppShift;
  return {
    RO,
    RI,
    flywheelFaceX,
    flywheelTop: RO + 36,
    discX: flywheelFaceX + ppShift / 2,
    ppX,
    ppTop: RO + 8,
    ppBottom: Math.max(RI - 6, 34),
    coverTop: RO + 28,
    pivot,
    rim,
    tip,
    bearingX: tip.x + 2,
    facing,
    carrier,
    gap: ppShift / 2,
  };
}
