import { getT, T } from '@/i18n/server';
import { Link } from '@/i18n/client';
import { ArrowLeft, Clock, Target } from 'lucide-react';
import { TL_BASE } from '@/torquelab/lib/navigation';
import { LESSON_META, OUTLINE } from '../content/outline';
import { M } from './Formula';
import { ThemeScope, ThemeToggle } from './ThemeScope';
import { SectionA } from './sections/SectionA';
import { SectionB } from './sections/SectionB';
import { SectionC } from './sections/SectionC';
import { SectionD } from './sections/SectionD';
import { SectionE } from './sections/SectionE';
import { SectionF } from './sections/SectionF';
import { SectionG } from './sections/SectionG';
import { SectionH } from './sections/SectionH';
import { SectionI } from './sections/SectionI';
import { SectionExamples } from './sections/SectionExamples';
import { SectionQuiz } from './sections/SectionQuiz';
import { SectionWorkbench } from './sections/SectionWorkbench';
import { SectionModel } from './sections/SectionModel';

const SYMBOLS: { sym: string; name: string; unit: string }[] = [
  { sym: '\\mu', name: 'Coefficient of friction', unit: '—' },
  { sym: 'F_n', name: 'Normal force', unit: 'N' },
  { sym: 'W', name: 'Axial clamping force', unit: 'N' },
  { sym: 'k', name: 'Spring stiffness', unit: 'N/m' },
  { sym: 'x', name: 'Spring compression', unit: 'm' },
  { sym: 'R_o,\\ R_i', name: 'Outer, inner radius', unit: 'm' },
  { sym: 'D_o,\\ D_i', name: 'Outer, inner diameter', unit: 'm' },
  { sym: 'R_m', name: 'Mean effective radius', unit: 'm' },
  { sym: 'A_f', name: 'Area of one friction face', unit: 'm²' },
  { sym: 'n', name: 'Friction interfaces', unit: '—' },
  { sym: 'T', name: 'Torque', unit: 'N·m' },
  { sym: 'p', name: 'Pressure', unit: 'Pa' },
];

function Contents({ className }: { className?: string }) {
  const t = getT();
  return (
    <ol className={className}>
      {OUTLINE.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="flex gap-2.5 px-4 py-1.5 text-[12.5px] text-cl-muted hover:bg-cl-raised hover:text-cl-fg">
            <span className="cl-num w-3 text-cl-accent">{t(s.letter)}</span>
            {t(s.title)}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function ClutchLessonView() {
  const t = getT();
  return (
    <ThemeScope>
      <Link href={`${TL_BASE}/learning`} className="inline-flex items-center gap-1.5 text-[12px] text-cl-dim hover:text-cl-accent">
        <ArrowLeft size={13} aria-hidden /> {t('Learning Centre')}
      </Link>

      <header className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span className="cl-num text-cl-accent">{t('DRV-01')}</span>
            <span className="h-px w-6 bg-cl-line2" aria-hidden />
            <span className="text-cl-dim">{t('Drivetrain lesson')}</span>
          </div>
          <h1 className="mt-2 font-tech text-[34px] font-bold uppercase leading-none tracking-[0.02em] text-cl-fg md:text-[44px]">{t(LESSON_META.title)}</h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-cl-muted">{t(LESSON_META.summary)}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-cl-dim">
            <Clock size={12} aria-hidden /> <T>About {LESSON_META.minutes} minutes · {OUTLINE.length} sections</T>
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_240px]">
        <article className="min-w-0 max-w-[880px]">
          <div className="grid gap-4 lg:grid-cols-2">
            <section aria-labelledby="obj-h" className="border border-cl-line bg-cl-panel p-4">
              <h2 id="obj-h" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">
                {t('You will learn to')}
              </h2>
              <ul className="mt-3 space-y-2">
                {LESSON_META.objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-[13px] leading-snug text-cl-muted">
                    <Target size={14} className="mt-0.5 shrink-0 text-cl-accent" aria-hidden />
                    {t(o)}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="sym-h" className="border border-cl-line bg-cl-panel p-4">
              <h2 id="sym-h" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">
                {t('Symbols and SI units')}
              </h2>
              <table className="cl-table mt-2">
                <tbody>
                  {SYMBOLS.map((s) => (
                    <tr key={s.sym}>
                      <td className="w-16">
                        <M>{s.sym}</M>
                      </td>
                      <td>{t(s.name)}</td>
                      <td className="whitespace-nowrap text-right">{s.unit === '—' ? <span className="text-cl-dim">—</span> : s.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[11.5px] leading-snug text-cl-dim">{t('Every calculation in this lesson is done in these base SI units. Convert mm, mm², kN and rev/min before substituting.')}</p>
            </section>
          </div>

          <details className="mt-6 border border-cl-line bg-cl-panel xl:hidden">
            <summary className="cursor-pointer px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">{t('Contents')}</summary>
            <Contents className="border-t border-cl-line py-1.5" />
          </details>

          <div className="mt-10 space-y-12">
            <SectionA />
            <SectionB />
            <SectionC />
            <SectionD />
            <SectionE />
            <SectionF />
            <SectionG />
            <SectionH />
            <SectionI />
            <SectionModel />
            <SectionWorkbench />
            <SectionExamples />
            <SectionQuiz />
          </div>

          <p className="mt-12 border-t border-cl-line pt-4 text-[11.5px] leading-relaxed text-cl-dim">{t(LESSON_META.disclaimer)}</p>
        </article>

        <aside className="hidden xl:block">
          <nav aria-label={t('Lesson sections')} className="sticky top-20 border border-cl-line bg-cl-panel">
            <p className="flex h-10 items-center border-b border-cl-line px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">{t('In this lesson')}</p>
            <Contents className="py-1.5" />
          </nav>
        </aside>
      </div>
    </ThemeScope>
  );
}
