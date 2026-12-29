/**
 * Which word lists each TorqueLab page needs, by its English address below
 * /torquelab. `common` comes with the frame around every page. The words test
 * follows each page's imports and fails when something it shows isn't here.
 */
import type { Pairs } from '../translate';
import { siCalibration } from './calibration';
import { siClutch } from './clutch';
import { siClutchTools } from './clutch-tools';
import { siCommon } from './common';
import { siCompare } from './compare';
import { siDashboard } from './dashboard';
import { siDiagnostics } from './diagnostics';
import { siDyno } from './dyno';
import { siGarage } from './garage';
import { siLearning } from './learning';
import { siLesson1 } from './lesson-1';
import { siLesson2 } from './lesson-2';
import { siLesson3 } from './lesson-3';
import { siLesson4 } from './lesson-4';
import { siLesson5 } from './lesson-5';
import { siLesson6 } from './lesson-6';
import { siLessons } from './lessons';
import { siLimits } from './limits';
import { siProjects } from './projects';
import { siSettings } from './settings';
import { siSimulator } from './simulator';
import { siSingleWords } from './single-words';
import { siSpec } from './spec';
import { siStore } from './store';

export const SI_COMMON: Pairs = { ...siCommon, ...siSingleWords };

/** The names of the lessons, wherever one is linked. */
export const SI_LESSON_NAMES = siLessons;

/** The text of each ECU lesson, by lesson number. */
export const SI_LESSONS: Readonly<Record<number, Pairs>> = { 1: siLesson1, 2: siLesson2, 3: siLesson3, 4: siLesson4, 5: siLesson5, 6: siLesson6 };

export const SI_PAGES = {
  '': [siDashboard, siSpec, siStore, siDyno, siLessons],
  garage: [siGarage, siSpec],
  calibration: [siCalibration, siCompare, siLimits, siStore, siLessons],
  simulator: [siSimulator, siLimits, siLessons],
  dyno: [siDyno, siLimits, siLessons],
  diagnostics: [siDiagnostics, siLessons],
  projects: [siProjects, siStore],
  'projects/[projectId]': [siProjects, siCompare, siLimits, siStore],
  settings: [siSettings],
  learning: [siLearning, siLessons],
  /** Together with the lesson's own list from SI_LESSONS. */
  'learning/[lessonId]': [siLearning, siLessons],
  /** The parts of the Clutch lesson that run in the browser. */
  'learning/clutch-theory': [siClutchTools],
} satisfies Record<string, readonly Pairs[]>;

/** The Clutch lesson's own text, which is rendered on the server. */
export const SI_CLUTCH: Pairs = { ...SI_COMMON, ...siClutchTools, ...siClutch };
