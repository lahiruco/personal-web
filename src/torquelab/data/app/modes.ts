import type { OperatingMode } from '@/torquelab/types';

export interface ModeInfo {
  id: OperatingMode;
  label: string;
  audience: string;
  summary: string;
  features: string[];
}

export const MODE_INFO: Record<OperatingMode, ModeInfo> = {
  beginner: {
    id: 'beginner',
    label: 'Beginner',
    audience: 'Automotive students & tuning newcomers',
    summary:
      'Preconfigured engines, simplified maps and explanations alongside every parameter. Ideal for learning how fuel, air and timing interact.',
    features: [
      'Core engine parameters with inline explanations',
      'Simplified fuel and ignition adjustments',
      'Stock vs modified comparison',
      'Guided learning activities',
    ],
  },
  advanced: {
    id: 'advanced',
    label: 'Advanced',
    audience: 'Technicians & advanced learners',
    summary:
      'The full parameter set, multi-dimensional map editors, limiters and protection strategies — with the dependencies between them enforced.',
    features: [
      'Complete engine specification',
      'Injection, boost, rail-pressure and timing maps (2D & 3D)',
      'Torque, smoke and temperature limiters',
      'Map comparison and calibration versions',
    ],
  },
};
