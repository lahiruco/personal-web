'use client';

import { useState } from 'react';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { MODE_INFO } from '@/torquelab/data/app/modes';
import type { OperatingMode } from '@/torquelab/types';
import { cn } from '@/torquelab/lib/cn';
import { Button, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { AccountPanel } from '@/torquelab/components/account/AccountPanel';

export function SettingsView() {
  const { mode, setMode, engines, resetWorkspace } = useTorqueLab();
  const [done, setDone] = useState(false);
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
                  <span className={cn('font-tech text-2xl font-bold uppercase tracking-[0.04em]', active && 'text-tl-cyan')}>{info.label}</span>
                  {active && <Tag tone="cyan">Active</Tag>}
                </div>
                <div className="mt-0.5 text-xs text-tl-dim">{info.audience}</div>
                <p className="mt-3 text-[13px] leading-relaxed text-tl-muted">{info.summary}</p>
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Units" code="UNT">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-tl-muted">Measurement system</span>
            <span className="text-tl-fg">Metric (kW · N·m · bar · °C)</span>
          </div>
          <p className="mt-3 text-xs text-tl-dim">Imperial units and psi boost display are planned.</p>
        </Panel>

        <Panel title="Local workspace" code="DAT">
          <p className="text-[13px] leading-relaxed text-tl-muted">
            Resets the operating mode, removes {variants} engine variant{variants === 1 ? '' : 's'} and restores every
            built-in engine to stock.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm('Reset the TorqueLab workspace? This cannot be undone.')) {
                  resetWorkspace();
                  setDone(true);
                }
              }}
            >
              Reset workspace
            </Button>
            {done && <span className="text-xs text-tl-green">Workspace reset.</span>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
