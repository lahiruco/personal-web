import { getT } from '@/i18n/server';
import { QUIZ } from '@/torquelab/clutch/content/quiz';
import { LessonSection, P } from '../LessonSection';
import { Quiz } from '../quiz/Quiz';

export function SectionQuiz() {
  const t = getT();
  return (
    <LessonSection id="quiz" letter="M" title="Check your understanding" lead="Concept questions, formula identification, radius-versus-diameter traps and full torque problems. Answer first; the explanation appears after you check.">
      <P>
        {t('Numerical answers are accepted within 1 % so that sensible rounding is not marked wrong. If your answer is a typical mistake — using a diameter as a radius, counting plates instead of interfaces, leaving rpm unconverted — the feedback says which one. Your progress is not saved when you leave the page.')}
      </P>
      <div className="mt-5">
        <Quiz questions={QUIZ} />
      </div>
    </LessonSection>
  );
}
