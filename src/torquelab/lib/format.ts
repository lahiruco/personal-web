export function fmt(value: number, decimals = 0): string {
  // Avoid "-0" for tiny negatives that round to zero.
  if (Math.abs(value) < 0.5 * 10 ** -decimals) value = 0;
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const LABELS = {
  turbo: {
    'fixed-geometry': 'Fixed geometry',
    wastegate: 'Wastegate',
    'variable-geometry': 'Variable geometry (VGT)',
  },
  injection: {
    'common-rail': 'Common rail',
    'unit-injector': 'Unit injector',
    port: 'Port injection',
    direct: 'Direct injection',
  },
  fuel: { diesel: 'Diesel', petrol: 'Petrol' },
  induction: { turbocharged: 'Turbocharged', 'naturally-aspirated': 'Naturally aspirated' },
} as const;
