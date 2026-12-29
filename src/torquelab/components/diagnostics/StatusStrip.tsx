'use client';

import { AlertTriangle, Gauge } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import { operatingMode, type DiagnosticSession } from '@/torquelab/engine/diagnostics';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

/** The dashboard-cluster view: warning light, operating mode and the key numbers. */
export function StatusStrip({ session: s, speed }: { session: DiagnosticSession; speed: number }) {
  const t = useT();
  const { u } = useTorqueLab();
  const mode = operatingMode(s);
  const out = s.out;
  const confirmed = s.codes.filter((c) => c.status === 'confirmed').length;
  const pending = s.codes.filter((c) => c.status === 'pending').length;
  return (
    <div className="grid grid-cols-2 gap-px border border-tl-line bg-tl-line sm:grid-cols-3 xl:grid-cols-6">
      <Cell label="Warning light">
        <span className={cn('flex items-center gap-2 font-semibold', s.actuators.mil ? 'text-tl-amber' : 'text-tl-dim')}>
          <span
            className={cn('flex h-6 w-6 items-center justify-center border', s.actuators.mil ? 'border-tl-amber bg-tl-amber/20 shadow-[0_0_12px_rgba(255,176,32,0.45)]' : 'border-tl-line2')}
            aria-hidden
          >
            <Gauge size={13} />
          </span>
          {t(s.actuators.mil ? 'ON' : 'Off')}
        </span>
      </Cell>
      <Cell label="Operating mode">
        <span className={cn('flex items-center gap-1.5 font-semibold', mode === 'limp' ? 'text-tl-red' : mode === 'normal' ? 'text-tl-green' : 'text-tl-dim')}>
          {mode === 'limp' && <AlertTriangle size={14} />}
          {t(mode === 'limp' ? 'Limp mode' : mode === 'normal' ? 'Normal' : 'Engine off')}
        </span>
      </Cell>
      <Cell label="Engine speed">
        <span className="tl-num">{fmt(out?.rpm ?? 0)}</span> <Unit>rpm</Unit>
      </Cell>
      <Cell label="Torque">
        <span className="tl-num">{u.value('torque', Math.max(0, out?.torqueNm ?? 0))}</span> <Unit>{u.label('torque')}</Unit>
      </Cell>
      <Cell label="Stored codes">
        <span className="tl-num">{confirmed}</span> <Unit>{t('confirmed')}</Unit>
        {pending > 0 && <span className="ml-2 text-[12px] text-tl-amber"><T>+{pending} pending</T></span>}
      </Cell>
      <Cell label="Simulated time">
        <span className="tl-num">{fmt(s.time, 0)}</span> <Unit>s</Unit>
        {speed > 1 && <span className="ml-2 text-[12px] text-tl-cyan">×{speed}</span>}
      </Cell>
    </div>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-w-0 bg-tl-panel px-3.5 py-2.5">
      <div className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-tl-dim">{t(label)}</div>
      <div className="mt-1 text-[17px] text-tl-fg">{children}</div>
    </div>
  );
}

const Unit = ({ children }: { children: React.ReactNode }) => <span className="text-[11px] text-tl-muted">{children}</span>;
