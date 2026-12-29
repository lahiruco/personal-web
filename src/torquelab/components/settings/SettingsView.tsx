'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { MODE_INFO } from '@/torquelab/data/app/modes';
import type { OperatingMode } from '@/torquelab/types';
import { cn } from '@/torquelab/lib/cn';
import { Button, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { AccountPanel } from '@/torquelab/components/account/AccountPanel';
import { UNIT_SYSTEMS, UNIT_SYSTEM_INFO } from '@/torquelab/lib/units';
import { showStartChecklist } from '@/torquelab/hooks/useStartChecklist';

export function SettingsView() {
  const t = useT();
  const { mode, setMode, units, setUnits, engines, resetWorkspace } = useTorqueLab();
  const [done, setDone] = useState(false);
  const [checklistShown, setChecklistShown] = useState(false);
  const variants = engines.filter((e) => !e.builtIn).length;

  return (
    <div className="space-y-6">
      <PageHeader code="09" eyebrow="Settings" title="Settings" description="Your account and workspace preferences. Engines, calibrations and settings are stored in this browser; My Projects can also be kept in your account." />

      <AccountPanel />

      <Panel title="Operating mode" code="MOD">
        <div className="grid gap-3 md:grid-cols-2">
          {(Object.keys(MODE_INFO) as OperatingMode[]).map((id) => {
            const info = MODE_INFO[id];
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                aria-pressed={active}
                className={cn(
                  'border p-4 text-left transition-colors',
                  active ? 'tl-corners border-tl-cyan/50 bg-tl-cyan/[0.05]' : 'border-tl-line hover:border-tl-line2',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={cn('font-tech text-2xl font-bold uppercase tracking-[0.04em]', active && 'text-tl-cyan')}>{t(info.label)}</span>
                  {active && <Tag tone="cyan">{t('Active')}</Tag>}
                </div>
                <div className="mt-0.5 text-xs text-tl-dim">{t(info.audience)}</div>
                <p className="mt-3 text-[13px] leading-relaxed text-tl-muted">{t(info.summary)}</p>
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Units" code="UNT">
          <div role="radiogroup" aria-label={t('Display units')} className="grid grid-cols-2 gap-2">
            {UNIT_SYSTEMS.map((id) => {
              const active = units === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setUnits(id)}
                  className={cn('border px-3 py-2.5 text-left transition-colors', active ? 'border-tl-cyan/50 bg-tl-cyan/[0.05]' : 'border-tl-line hover:border-tl-line2')}
                >
                  <span className={cn('block font-tech text-lg font-bold uppercase tracking-[0.04em]', active && 'text-tl-cyan')}>{t(UNIT_SYSTEM_INFO[id].label)}</span>
                  <span className="tl-num block text-[11.5px] text-tl-dim">{t(UNIT_SYSTEM_INFO[id].summary)}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-tl-dim">
            {t('Changes how results are shown: simulator, dyno, diagnostics and comparisons. ECU maps, engine specifications and lesson maths stay metric, the units the virtual ECU works in.')}
          </p>
        </Panel>

        <Panel title="Local workspace" code="DAT">
          <p className="text-[13px] leading-relaxed text-tl-muted">
            <T>Resets the operating mode and units, removes {variants} engine variant{variants === 1 ? '' : 's'} and restores every
            built-in engine to stock.</T>
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm(t('Reset the TorqueLab workspace? This cannot be undone.'))) {
                  resetWorkspace();
                  setDone(true);
                }
              }}
            >
              {t('Reset workspace')}
            </Button>
            {done && <span className="text-xs text-tl-green">{t('Workspace reset.')}</span>}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-tl-line pt-4">
            <p className="text-[13px] text-tl-muted">{t('The Dashboard’s “Start here” checklist.')}</p>
            <Button
              variant="secondary"
              onClick={() => {
                showStartChecklist();
                setChecklistShown(true);
              }}
            >
              {t(checklistShown ? 'Shown on the Dashboard' : 'Show it again')}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
