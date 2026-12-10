/** Lesson outline: drives the table of contents and section anchors. */
export interface OutlineItem {
  id: string;
  letter: string;
  title: string;
}

export const OUTLINE: OutlineItem[] = [
  { id: 'introduction', letter: 'A', title: 'Introduction to the clutch' },
  { id: 'friction', letter: 'B', title: 'Coefficient of friction' },
  { id: 'springs', letter: 'C', title: 'Total spring force' },
  { id: 'limiting-friction', letter: 'D', title: 'Limiting friction force' },
  { id: 'area', letter: 'E', title: 'Friction surface area' },
  { id: 'mean-radius', letter: 'F', title: 'Mean effective radius' },
  { id: 'torque', letter: 'G', title: 'Clutch torque capacity' },
  { id: 'pressure', letter: 'H', title: 'Clutch surface pressure' },
  { id: 'design', letter: 'I', title: 'Further clutch calculations' },
  { id: 'model', letter: 'J', title: 'Interactive clutch model' },
  { id: 'workbench', letter: 'K', title: 'Calculation workbench' },
  { id: 'examples', letter: 'L', title: 'Worked examples' },
  { id: 'quiz', letter: 'M', title: 'Check your understanding' },
];

export const LESSON_META = {
  title: 'Clutch theory & calculations',
  summary:
    'How a friction clutch transmits torque, and how to calculate friction force, spring force, friction area, mean radius, torque capacity, surface pressure and safety factor — with the assumptions behind every equation.',
  minutes: 100,
  objectives: [
    'Explain how a friction clutch connects and disconnects the engine and gearbox, and name its main components',
    'Apply F = μ·Fₙ and distinguish static, kinetic and limiting friction',
    'Calculate the total spring (clamping) force from individual springs',
    'Calculate the annular friction area from radii or diameters',
    'Find the mean effective radius under uniform-pressure and uniform-wear theory',
    'Determine the number of friction interfaces and calculate torque capacity T = n·μ·W·Rₘ',
    'Calculate average surface pressure and explain how local pressure varies',
    'Rearrange the torque equation to size the clamping force, friction coefficient or number of interfaces',
  ],
  disclaimer:
    'Example values in this lesson are educational examples, not manufacturer specifications. Real clutch design also involves thermal capacity, wear life, release-system loads and manufacturer test data.',
} as const;
