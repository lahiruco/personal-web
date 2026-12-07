/**
 * TorqueLab engine layer — framework-free TypeScript.
 *
 *  calculations/  pure physical/geometric relationships
 *  models/        models built from calculations (derived figures, curves)
 *  constraints/   plausibility & protection rules
 *  calibration/   virtual ECU maps: stock generation, lookups, editing, checks
 *  simulation/    time-stepped engine simulation and comparisons
 *  analysis/      plain-language explanations of simulated results
 *  dyno/          virtual dyno: step and inertia-ramp tests, correction, run comparison
 */
export * from './calculations/geometry';
export * from './models/derived';
export * from './models/referenceCurve';
export * from './models/hardware';
export * from './constraints/specChecks';
export * from './calibration';
export * from './simulation';
export * from './analysis';
export * from './dyno';
