import type { EngineProfile } from '@/torquelab/types';

/**
 * TL-D20CR — TorqueLab's reference 2.0 L common-rail turbo-diesel.
 *
 * EDUCATIONAL SAMPLE DATA. These values are representative of the class of
 * modern 2.0 L passenger-car diesels, chosen to be internally consistent for
 * teaching. They are NOT taken from, and must not be used as, the calibration
 * or specification of any real vehicle or engine.
 */
export const TD20_CR: EngineProfile = {
  id: 'tl-d20cr',
  code: 'TL-D20CR',
  name: '2.0 Common-Rail Turbo Diesel',
  description:
    'Inline four-cylinder, 16-valve DOHC diesel with a variable-geometry turbocharger, intercooler and high-pressure common-rail injection.',
  builtIn: true,
  geometry: {
    layout: 'inline',
    cylinders: 4,
    boreMm: 84,
    strokeMm: 90,
    compressionRatio: 16.5,
    valvesPerCylinder: 4,
  },
  induction: {
    type: 'turbocharged',
    turbo: 'variable-geometry',
    maxBoostBar: 1.5,
    intercooled: true,
  },
  fuelSystem: {
    fuel: 'diesel',
    injection: 'common-rail',
    maxRailPressureBar: 1800,
    injectionEventsPerCycle: 3,
  },
  limits: {
    idleRpm: 800,
    redlineRpm: 4600,
    egtLimitC: 780,
  },
  hardware: {
    designTorqueNm: 390,
    turboMaxBoostBar: 2.0,
    injectorMaxMg: 75,
  },
  rated: {
    powerKw: 110,
    powerRpm: 4000,
    torqueNm: 340,
    torqueRpmFrom: 1750,
    torqueRpmTo: 2500,
  },
};
