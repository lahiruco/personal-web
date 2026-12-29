import { Sigma } from 'lucide-react';
import { getT } from '@/i18n/server';
import { cn } from '@/torquelab/lib/cn';
import { Formula, M } from './Formula';

export interface FormulaVariable {
  /** Symbol in TeX, e.g. `R_m` */
  sym: string;
  name: string;
  /** Unit in TeX, e.g. `\\text{N·m}`; `—` for dimensionless */
  unit: string;
}

interface FormulaCardProps {
  id?: string;
  /** Short code shown in the header, e.g. "G1" */
  code: string;
  title: string;
  /** One or more display equations */
  tex: string | string[];
  /** Read-aloud form for screen readers */
  spoken?: string;
  variables?: FormulaVariable[];
  /** Plain-English meaning of the equation */
  children?: React.ReactNode;
  /** Conditions under which the equation holds */
  assumptions?: React.ReactNode[];
  tone?: 'default' | 'key';
}

/** A formula with its variables, units, meaning and assumptions. */
export function FormulaCard({ id, code, title, tex, spoken, variables, children, assumptions, tone = 'default' }: FormulaCardProps) {
  const tr = getT();
  const lines = Array.isArray(tex) ? tex : [tex];
  return (
    <section id={id} className={cn('my-5 min-w-0 scroll-mt-24 border bg-cl-panel', tone === 'key' ? 'border-cl-accent/50' : 'border-cl-line')}>
      <header className="flex h-10 items-center gap-2.5 border-b border-cl-line px-4">
        <Sigma size={14} className="text-cl-accent" aria-hidden />
        <span className="cl-num text-[11.5px] font-semibold tracking-[0.14em] text-cl-accent">{tr(code)}</span>
        <h4 className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">{tr(title)}</h4>
      </header>
      <div className="space-y-1 border-b border-cl-line bg-cl-raised/60 px-4 py-4 text-[1.05rem] text-cl-fg">
        {lines.map((t, i) => (
          <Formula key={i} tex={t} label={i === 0 && spoken ? tr(spoken) : undefined} />
        ))}
      </div>
      {variables && variables.length > 0 && (
        <div className="overflow-x-auto px-1 pt-1">
          <table className="cl-table">
            <thead>
              <tr>
                <th scope="col">{tr('Symbol')}</th>
                <th scope="col">{tr('Quantity')}</th>
                <th scope="col">{tr('SI unit')}</th>
              </tr>
            </thead>
            <tbody>
              {variables.map((v) => (
                <tr key={v.sym}>
                  <td>
                    <M>{v.sym}</M>
                  </td>
                  <td>{tr(v.name)}</td>
                  <td>{v.unit === '—' ? <span className="text-cl-dim">{tr('dimensionless')}</span> : <M>{v.unit}</M>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(children || assumptions) && (
        <div className="space-y-3 px-4 py-3.5 text-[13.5px] leading-relaxed text-cl-muted">
          {children}
          {assumptions && assumptions.length > 0 && (
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">{tr('Assumptions')}</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-cl-dim">
                {assumptions.map((a, i) => (
                  <li key={i}>{tr(a)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
