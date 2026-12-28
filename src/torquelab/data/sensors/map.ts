/** Marker positions on the vehicle map: x from the front bumper, y across the car (− is the car's right side). */
export const MAP_SIZE = { length: 860, width: 420 } as const;
export const ECU_AT = [452, -148] as const;

export const MAP_POINTS: Record<string, readonly [number, number]> = {
  'rail-metering-valve': [112, -84],
  'rail-pressure': [186, -84],
  'boost-pressure': [270, -128],
  'egr-valve': [384, -74],
  'coolant-temperature': [112, 0],
  'common-rail-injector': [202, 0],
  'crankshaft-position': [334, 0],
  'mass-air-flow': [124, 104],
  'vgt-turbo-actuator': [312, 92],
  'wheel-speed': [206, 182],
  'oxygen-sensor': [470, 92],
  'accelerator-pedal': [540, -92],
};
