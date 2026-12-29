'use client';

import { T, useT } from '@/i18n/client';
import type { SimOutputs } from '@/torquelab/engine/simulation';
import { CONSTRAINT_INFO, CONSTRAINT_KIND_LABEL } from '@/torquelab/data/simulator/explanations';
import { fmt } from '@/torquelab/lib/format';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity, Units } from '@/torquelab/lib/units';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';

const KIND_CLS = {
  ecu: 'border-tl-cyan/40 text-tl-cyan',
  hardware: 'border-tl-amber/45 text-tl-amber',
  physics: 'border-tl-line2 text-tl-steel',
} as const;

const QUANTITY: Record<string, Quantity> = { bar: 'pressure', 'N·m': 'torque', '°C': 'temperature' };

/** A restriction's value in the display unit (fuel, rpm and timing stay as the ECU sees them). */
const fmtVal = (u: Units, v: number, unit: string) => {
  const q = QUANTITY[unit];
  if (q) return u.format(q, v, unit === 'bar' ? 2 : 0);
  return `${fmt(v, unit === 'mg' || unit === '°BTDC' ? 1 : 0)} ${unit}`;
};

/**
 * Live breakdown of everything holding the engine back right now: which
 * limiter is restricting torque, by how much, and what it allowed versus what
 * the calibration asked for.
 */
export function LimitingFactors({ out }: { out: SimOutputs }) {
  const t = useT();
  const { u } = useTorqueLab();
  const tq = u.label('torque');
  const running = out.phase === 'running' && out.rpm > 100;
  const demand = Math.max(0, out.demandTorqueNm);
  const delivered = Math.max(0, out.torqueNm);
  const withheld = Math.max(0, demand - delivered);
  const primary = out.restrictions.find((r) => r.torqueCutNm >= 1);
  const scale = Math.max(1, demand, ...out.restrictions.map((r) => r.torqueCutNm));

  return (
    <Panel title="Limiting factors" code="LFX">
      {!running ? (
        <p className="text-[13px] text-tl-dim">{t('Start the engine to see what limits its torque.')}</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-px border border-tl-line bg-tl-line [&>*]:bg-tl-panel [&>*]:px-3 [&>*]:py-2">
            <div title={t("Torque the calibration's fuel request would make right now, before any limiter")}>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t('Requested')}</div>
              <div className="tl-num text-lg font-semibold text-tl-fg">
                {u.value('torque', demand)} <span className="text-xs text-tl-muted">{t(tq)}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t('Delivered')}</div>
              <div className="tl-num text-lg font-semibold text-tl-cyan">
                {u.value('torque', delivered)} <span className="text-xs text-tl-muted">{t(tq)}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t('Withheld')}</div>
              <div className={cn('tl-num text-lg font-semibold', withheld >= 1 ? 'text-tl-amber' : 'text-tl-dim')}>
                {u.value('torque', withheld)} <span className="text-xs text-tl-muted">{t(tq)}</span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[13px]" aria-live="polite">
            {primary ? (
              <>
                <span className="text-tl-muted">{t('Torque restricted by')} </span>
                <span className="font-semibold text-tl-amber">{t(CONSTRAINT_INFO[primary.id].label)}</span>
                <span className="tl-num text-tl-amber">
                  {' '}
                  −{u.format('torque', primary.torqueCutNm)} ({fmt((primary.torqueCutNm / Math.max(1, demand)) * 100)} %)
                </span>
              </>
            ) : (
              <span className="text-tl-green">{t('No limiter is restricting torque — the engine makes what the calibration asks for.')}</span>
            )}
          </p>

          {out.restrictions.length > 0 && (
            <ul className="mt-3 space-y-2">
              {out.restrictions.map((r) => (
                <li key={r.id} className="border border-tl-line bg-tl-bg/60 px-3 py-2" title={t(CONSTRAINT_INFO[r.id].explain)}>
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold text-tl-fg">{t(CONSTRAINT_INFO[r.id].label)}</span>
                    <span className={cn('border px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.1em]', KIND_CLS[r.kind])}>
                      {t(CONSTRAINT_KIND_LABEL[r.kind])}
                    </span>
                    <span className={cn('tl-num ml-auto text-[12px]', r.torqueCutNm >= 1 ? 'text-tl-amber' : 'text-tl-dim')}>
                      {t(r.torqueCutNm >= 1 ? `−${u.format('torque', r.torqueCutNm)}` : 'indirect')}
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-1 bg-tl-line">
                    <div className="absolute inset-y-0 left-0 bg-tl-amber/80" style={{ width: `${Math.min(100, (r.torqueCutNm / scale) * 100)}%` }} />
                  </div>
                  <div className="tl-num mt-1.5 flex flex-wrap justify-between gap-x-3 text-[11px] text-tl-muted">
                    <span>
                      {t(r.id === 'timing' ? 'Timing' : 'Asked')} {fmtVal(u, r.requested, r.unit)} → {t(r.id === 'timing' ? 'optimum' : 'allowed')} {fmtVal(u, r.allowed, r.unit)}
                    </span>
                    {r.fuelCutMg > 0.05 && <span><T>−{fmt(r.fuelCutMg, 1)} mg fuel</T></span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-tl-dim">{t('Simulated estimate. “Indirect” factors limit air or efficiency rather than removing fuel.')}</p>
        </>
      )}
    </Panel>
  );
}
