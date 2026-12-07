import type { LessonStatus } from '@/torquelab/engine/learning';
import type { Tone } from '@/torquelab/components/ui/Readout';

export const STATUS_TAG: Record<LessonStatus, { label: string; tone: Tone }> = {
  notStarted: { label: 'Not started', tone: 'muted' },
  inProgress: { label: 'In progress', tone: 'amber' },
  completed: { label: 'Completed', tone: 'green' },
};
