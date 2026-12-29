import { ChevronRight } from 'lucide-react';
import { getT, T } from '@/i18n/server';
import { WORKED_EXAMPLES } from '@/torquelab/clutch/content/examples';
import { M } from '../Formula';
import { LessonSection, P } from '../LessonSection';
import { SolutionSteps } from '../workbench/SolutionSteps';

export function SectionExamples() {
  const tr = getT();
  return (
    <LessonSection id="examples" letter="L" title="Worked examples" lead="Exam-style problems covering every calculation in the lesson. Try each one on paper first, then open the solution to check your method as well as your answer.">
      <P>
        {tr('Every solution follows the same seven steps as the workbench: given data (converted to SI), what is required, the formula, substitution, calculation, the final answer and what it means. The numbers are produced by the same tested functions as the workbench.')}
      </P>
      <ol className="mt-5 space-y-5">
        {WORKED_EXAMPLES.map((ex, i) => (
          <li key={ex.id} id={ex.id} className="scroll-mt-20 border border-cl-line bg-cl-panel">
            <div className="border-b border-cl-line px-4 py-3.5">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">
                <span className="cl-num text-cl-accent"><T>Example {i + 1}</T></span>
                {ex.topics.map((t) => (
                  <span key={t} className="border border-cl-line2 px-1.5 py-0.5 text-[10px] tracking-[0.08em]">
                    {tr(t)}
                  </span>
                ))}
              </p>
              <h3 className="mt-1.5 text-[16px] font-semibold text-cl-fg">{tr(ex.title)}</h3>
              <p className="mt-2 max-w-[75ch] text-[14px] leading-relaxed text-cl-muted">{tr(ex.problem)}</p>
            </div>
            <div className="divide-y divide-cl-line">
              {ex.parts.map((part) => (
                <details key={part.ask} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-cl-raised/60 [&::-webkit-details-marker]:hidden">
                    <ChevronRight size={15} aria-hidden className="shrink-0 text-cl-accent transition-transform group-open:rotate-90" />
                    <span className="min-w-0 flex-1 text-[13.5px] text-cl-fg">{tr(part.ask)}</span>
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-cl-dim group-open:hidden">{tr('Show solution')}</span>
                    <span className="hidden max-w-[50%] overflow-x-auto overflow-y-hidden text-[13px] group-open:inline">
                      <M>{part.solution.answer.tex}</M>
                    </span>
                  </summary>
                  <div className="border-t border-cl-line bg-cl-bg/40 pb-2">
                    <SolutionSteps s={part.solution} t={tr} />
                  </div>
                </details>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </LessonSection>
  );
}
