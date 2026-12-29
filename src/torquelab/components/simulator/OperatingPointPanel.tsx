import { useT } from '@/i18n/client';
import type { SimOutputs } from '@/torquelab/engine/simulation';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';

function Row({ label, value, unit, note, hi }: { label: string; value: string; unit?: string; note?: string; hi?: boolean }) {
  const t = useT();
  return (
    <tr className="border-b border-tl-line last:border-0">
      <th scope="row" className="py-1.5 pr-3 text-left text-[12px] font-normal text-tl-muted">{t(label)}</th>
      <td className={cn('tl-num py-1.5 text-right text-[15px] font-semibold', hi ? 'text-tl-cyan' : 'text-tl-fg')}>
        {t(value)}
        {unit && <span className="ml-1 text-[11px] font-medium text-tl-dim">{unit}</span>}
      </td>
      <td className="hidden py-1.5 pl-3 text-left text-[11px] text-tl-dim 2xl:table-cell">{t(note)}</td>
    </tr>
  );
}

/** Advanced view: what the ECU looked up and decided at this instant. */
export function OperatingPointPanel({ out }: { out: SimOutputs }) {
  const op = out.op;
  const lam = Number.isFinite(out.lambda) ? fmt(out.lambda, 2) : '—';
  return (
    <Panel title="Operating point · map lookups" code="ECU">
      <table className="w-full">
        <tbody>
          <Row label="Pedal demand fuel" value={fmt(op.pedalFuelMg, 1)} unit="mg" note="Injection quantity map" />
          <Row label="Idle governor fuel" value={fmt(op.idleFuelMg, 1)} unit="mg" note="Closed-loop idle control" />
          <Row label="Smoke-limit fuel" value={fmt(op.smokeLimitFuelMg, 1)} unit="mg" note={`Air ÷ (14.5 × λmin ${fmt(op.lambdaMin, 2)})`} />
          <Row label="Injected fuel" value={fmt(out.fuelMg, 1)} unit="mg" hi note="After all limiters" />
          <Row label="Air mass" value={fmt(op.airMassMg)} unit="mg" note={`λ ${lam}`} />
          <Row label="Boost target / capacity" value={`${fmt(op.boostTargetBar, 2)} / ${fmt(op.boostCapacityBar, 2)}`} unit="bar" note="Boost map / turbo limit" />
          <Row label="Injection timing" value={fmt(op.timingDeg, 1)} unit="°BTDC" note={`Optimum ${fmt(op.timingOptimalDeg, 1)}°`} />
          <Row label="Rail target / actual" value={`${fmt(op.railTargetBar)} / ${fmt(out.railBar)}`} unit="bar" note="Rail pressure map" />
          <Row label="Torque limit / actual" value={`${fmt(op.torqueLimitNm)} / ${fmt(out.torqueNm)}`} unit="N·m" note="Torque limiter" />
        </tbody>
      </table>
    </Panel>
  );
}
