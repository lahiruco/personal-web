/**
 * Number of effective friction interfaces from clutch construction.
 *
 * In a clutch pack the plates alternate between members locked to the input
 * (flywheel, pressure plate, outer-splined plates) and members locked to the
 * output (friction discs). Every place where an input member touches an output
 * member is one interface, so for a correctly alternating stack:
 *
 *     n = (driving members + driven members) − 1
 *
 * Single-plate dry clutch: flywheel + pressure plate (2 driving) and one disc
 * (1 driven) → n = 3 − 1 = 2.
 */
import { ClutchInputError } from './clutch';

export function interfacesFromStack(drivingMembers: number, drivenMembers: number): number {
  for (const [v, f] of [
    [drivingMembers, 'Driving members'],
    [drivenMembers, 'Driven members'],
  ] as const) {
    if (!Number.isInteger(v) || v < 1) throw new ClutchInputError(`${f} must be a whole number of at least 1.`, f);
  }
  // An alternating stack needs the counts to differ by at most one.
  if (Math.abs(drivingMembers - drivenMembers) > 1) {
    throw new ClutchInputError('In an alternating stack the driving and driven counts differ by at most one.', 'Driven members');
  }
  return drivingMembers + drivenMembers - 1;
}

/** Interfaces in a single-plate clutch with one two-sided disc. */
export const SINGLE_PLATE_INTERFACES = interfacesFromStack(2, 1);
