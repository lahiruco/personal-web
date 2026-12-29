import { getT, T } from '@/i18n/server';
import { LessonSection, P, UL } from '../LessonSection';
import { Workbench } from '../workbench/Workbench';

export function SectionWorkbench() {
  const t = getT();
  return (
    <LessonSection
      id="workbench"
      letter="K"
      title="Calculation workbench"
      lead="Enter your own clutch data. Every result updates as you type, and each one opens into a full step-by-step solution."
    >
      <UL>
        <li>
          <T><strong>Units:</strong> type values in the units you have (mm, m, kN, N/mm…). The workbench converts them to SI once, and the &quot;Given data&quot; step shows each conversion.</T>
        </li>
        <li>
          <T><strong>Radius or diameter:</strong> choose which you are entering. The formulas switch to the matching form, so you never halve a diameter by hand.</T>
        </li>
        <li>
          <T><strong>Theory:</strong> switch between uniform wear and uniform pressure and watch the mean radius, torque and safety factor change.</T>
        </li>
      </UL>
      <P>{t('Red messages mean an input cannot be used. Amber messages mean the input is valid but unusual for a vehicle clutch — check it before trusting the answer.')}</P>
      <div className="mt-5">
        <Workbench />
      </div>
    </LessonSection>
  );
}
