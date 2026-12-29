import { useT } from '@/i18n/client';
import type { SimOutputs } from '@/torquelab/engine/simulation';
import { LIMITER_INFO, type LimiterId } from '@/torquelab/data/simulator/explanations';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';

const STRESS: { key: keyof SimOutputs['stress']; label: string; hint: string }[] = [
  { key: 'mechanical', label: 'Mechanical', hint: 'Cylinder pressure (BMEP, timing advance) and engine speed vs design limits' },
  { key: 'thermal', label: 'Thermal', hint: 'Exhaust gas temperature vs protection limit' },
  { key: 'turbo', label: 'Turbo', hint: 'Boost vs turbocharger specification' },
  { key: 'smoke', label: 'Smoke', hint: 'Estimated exhaust opacity' },
];

export function LimiterPanel({ out }: { out: SimOutputs }) {
  const t = useT();
  return (
    <Panel title="ECU limiters & stress" code="LIM">
      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {(Object.keys(LIMITER_INFO) as LimiterId[]).map((id) => {
          const info = LIMITER_INFO[id];
          const active = out.limiters[id];
          return (
            <li
              key={id}
              title={t(info.explain)}
              className={cn(
                'flex items-center gap-2.5 border px-2.5 py-2 text-[12px] transition-colors',
                !active && 'border-tl-line text-tl-dim',
                active && info.severity === 'info' && 'border-tl-cyan/50 bg-tl-cyan/[0.07] text-tl-cyan',
                active && info.severity === 'warning' && 'border-tl-amber/50 bg-tl-amber/[0.08] text-tl-amber',
                active && info.severity === 'critical' && 'border-tl-red/50 bg-tl-red/[0.08] text-tl-red',
              )}
            >
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full', active ? 'bg-current shadow-[0_0_8px_currentColor]' : 'bg-tl-line2')}
                aria-hidden
              />
              <span className="font-semibold">{t(info.label)}</span>
              <span className="sr-only">{t(active ? 'active' : 'inactive')}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 space-y-3">
        {STRESS.map((s) => {
          const v = out.stress[s.key];
          const pct = Math.min(1.25, Math.max(0, v)) / 1.25;
          const tone = v >= 1 ? 'bg-tl-red' : v >= 0.85 ? 'bg-tl-amber' : 'bg-tl-cyan';
          return (
            <div key={s.key} title={t(s.hint)}>
              <div className="flex items-baseline justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-[0.12em] text-tl-steel">{t(s.label)}</span>
                <span className={cn('tl-num text-sm font-semibold', v >= 1 ? 'text-tl-red' : v >= 0.85 ? 'text-tl-amber' : 'text-tl-fg')}>
                  {Math.round(v * 100)}%
                </span>
              </div>
              <div className="relative mt-1 h-1.5 bg-tl-line">
                <div className={cn('absolute inset-y-0 left-0 transition-[width] duration-100', tone)} style={{ width: `${pct * 100}%` }} />
                <div className="absolute inset-y-[-3px] w-px bg-tl-red/70" style={{ left: `${(1 / 1.25) * 100}%` }} aria-hidden />
              </div>
            </div>
          );
        })}
        <p className="text-[11px] text-tl-dim">{t('100% = design limit (red mark). Indicators are simulated estimates.')}</p>
      </div>
    </Panel>
  );
}
