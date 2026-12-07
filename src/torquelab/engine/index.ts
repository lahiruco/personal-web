/**
 * TorqueLab engine layer — framework-free TypeScript.
 *
 *  calculations/  pure physical/geometric relationships
 *  models/        models built from calculations (derived figures, curves)
 *  constraints/   plausibility & protection rules
 *  simulation/    time-stepped engine simulation (next milestone)
 */
export * from './calculations/geometry';
export * from './models/derived';
export * from './models/referenceCurve';
export * from './constraints/specChecks';
export * from './calibration';
export * from './simulation';
