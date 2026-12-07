/**
 * Virtual ECU calibration data. A teaching model of how diesel ECU maps are
 * organised — not a format for real ECU binaries or vehicle calibrations.
 */

export interface MapAxis {
  label: string;
  unit: string;
  /** Strictly increasing breakpoints */
  values: number[];
}

/** 2D lookup table. `values[row][col]` where rows follow `y` and columns follow `x`. */
export interface Map2D {
  kind: '2d';
  id: string;
  label: string;
  unit: string;
  description: string;
  x: MapAxis;
  y: MapAxis;
  values: number[][];
}

/** 1D curve. `values[i]` corresponds to `x.values[i]`. */
export interface Map1D {
  kind: '1d';
  id: string;
  label: string;
  unit: string;
  description: string;
  x: MapAxis;
  values: number[];
}

export interface CalibrationMaps {
  /** Driver demand fuel, mg/stroke — RPM × pedal */
  injectionQuantity: Map2D;
  /** Boost pressure target, bar gauge — RPM × fuel quantity */
  boostTarget: Map2D;
  /** Main injection start, °BTDC — RPM × fuel quantity */
  injectionTiming: Map2D;
  /** Rail pressure target, bar — RPM × fuel quantity */
  railPressure: Map2D;
  /** Maximum brake torque, N·m — by RPM */
  torqueLimiter: Map1D;
  /** Minimum permitted lambda (air-fuel ratio / stoichiometric) — by RPM */
  smokeLimiter: Map1D;
}

export type MapId = keyof CalibrationMaps;

export interface Calibration {
  id: string;
  name: string;
  engineId: string;
  /** True for a calibration generated as the engine's stock baseline */
  stock: boolean;
  maps: CalibrationMaps;
}

/** A user calibration saved in the workspace. */
export interface SavedCalibration extends Calibration {
  stock: false;
  createdAt: number;
  updatedAt: number;
  /** Engine specification the calibration was created against (see `specFingerprint`) */
  specFingerprint: string;
  /** The project version this calibration was opened from or last saved as */
  project?: CalibrationProjectLink;
}

export interface CalibrationProjectLink {
  projectId: string;
  projectName: string;
  version: number;
}
