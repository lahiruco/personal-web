'use client';

import { useCallback, useEffect, useState } from 'react';
import { markStarted, normaliseProgress, recordQuiz, type LearningProgress, type QuizResult } from '@/torquelab/engine/learning';
import { LESSON_IDS } from '@/torquelab/data/learning/lessons';
import { clearRecord, loadRecord, saveRecord } from '@/torquelab/lib/storage';

const KEY = 'torquelab:learning:v1';

/** Lesson progress, kept in this browser alongside the workspace. */
export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(normaliseProgress(loadRecord(KEY), LESSON_IDS));
    setHydrated(true);
  }, []);

  const update = useCallback((fn: (p: LearningProgress) => LearningProgress) => {
    setProgress((p) => {
      const next = fn(p);
      if (next !== p) saveRecord(KEY, next);
      return next;
    });
  }, []);

  const start = useCallback((lessonId: string) => update((p) => markStarted(p, lessonId, Date.now())), [update]);
  const submitQuiz = useCallback((lessonId: string, r: QuizResult) => update((p) => recordQuiz(p, lessonId, r, Date.now())), [update]);
  const reset = useCallback(() => {
    clearRecord(KEY);
    setProgress({});
  }, []);

  return { progress, hydrated, start, submitQuiz, reset };
}
