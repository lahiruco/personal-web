import type { Pin } from '@/torquelab/engine/sensors';
import { S } from '@/torquelab/data/sensors/strings';
import { cn } from '@/torquelab/lib/cn';

/** Every place that names a connector pin: the drawing, the pinout and the probe buttons. */
export const pinName = (p: Pin) => (p.note ? `${p.tag} ${p.note}` : p.tag);

const FILL = { supply: 'fill-tl-amber', ground: 'fill-tl-steel', signal: 'fill-tl-cyan' } as const;
const TEXT = { supply: 'text-tl-amber', ground: 'text-tl-steel', signal: 'text-tl-cyan' } as const;
const EDGE = { supply: 'stroke-tl-amber', ground: 'stroke-tl-steel', signal: 'stroke-tl-cyan' } as const;

interface TagsProps {
  pins: Pin[];
  /** Distance of a wire from the signal axis */
  at: (pin: number) => number;
  gap: number;
  conn: number;
  ecu: number;
  tall: boolean;
  X: (s: number, n: number) => number;
  Y: (s: number, n: number) => number;
  /** Pin numbers on the connector; the probes bring their own */
  numbers: boolean;
}

/** Pin names where the wires enter the ECU, clear of the probes and fault markers. */
export function PinTags({ pins, at, gap, conn, ecu, tall, X, Y, numbers }: TagsProps) {
  return (
    <g className="pointer-events-none" fontWeight={600}>
      {pins.map((p) => {
        const n = at(p.number);
        // Above its own wire, and above the waveform on a signal wire.
        const rise = p.role === 'signal' ? (gap < 44 ? 19 : 22) : 8;
        const x = X(ecu, n);
        const y = Y(ecu, n);
        return (
          <g key={p.id}>
            {tall ? (
              <>
                <rect x={x - (gap - 4) / 2} y={y - 32} width={gap - 4} height={30} className={cn('fill-tl-bg', EDGE[p.role])} strokeOpacity={0.6} />
                <text x={x} y={y - (p.note ? 19.5 : 13)} textAnchor="middle" fontSize={12} className={FILL[p.role]}>{p.tag}</text>
                {p.note && <text x={x} y={y - 7} textAnchor="middle" fontSize={11.5} className={FILL[p.role]}>{p.note}</text>}
              </>
            ) : (
              <text x={x - 5} y={y - rise} textAnchor="end" fontSize={12} className={FILL[p.role]}>{pinName(p)}</text>
            )}
            {numbers && (
              <>
                <circle cx={X(conn, n)} cy={Y(conn, n)} r={8} className="fill-tl-bg stroke-tl-steel" strokeWidth={1.2} />
                <text x={X(conn, n)} y={Y(conn, n) + 4} textAnchor="middle" fontSize={11} className="fill-tl-fg">{p.number}</text>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

export function Pinout({ pins }: { pins: Pin[] }) {
  return (
    <>
      <dl className="mt-1 divide-y divide-tl-line">
        {pins.map((p) => (
          <div key={p.id} className="grid grid-cols-[22px_84px_minmax(0,1fr)] gap-x-2 py-2 text-[13.5px] leading-snug">
            <dt className="contents">
              <span className="tl-num font-semibold text-tl-fg">{p.number}</span>
              <span className={cn('font-semibold', TEXT[p.role])}>{pinName(p)}</span>
            </dt>
            <dd className="text-tl-muted">{p.about}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 text-[12.5px] leading-snug text-tl-dim">{S.learn.pinNote}</p>
    </>
  );
}

/** "Pin 3 (Signal) to pin 2 (GND)". Node ids: s1 component side, h1 harness side, anything else is chassis. */
export function probeText(pins: Pin[], red: string, black: string, connected: boolean): string {
  const name = (id: string) => {
    const pin = pins.find((p) => p.number === Number(id.slice(1)));
    if (!pin) return S.test.chassis;
    return `${connected ? S.test.pin : id[0] === 'h' ? S.test.harness : S.test.sensor} ${pin.number} (${pinName(pin)})`;
  };
  const to = name(black);
  return `${name(red)} to ${to[0].toLowerCase()}${to.slice(1)}`;
}

/** Buttons for one probe, grouped by connector side when it is unplugged. */
export function PinPicker<T extends string>({ label, pins, connected, chassis, value, onChange }: { label: string; pins: Pin[]; connected: boolean; chassis: T; value: T; onChange: (node: T) => void }) {
  const button = (node: T, number: string, name: string, tone: string) => (
    <button
      key={node}
      type="button"
      role="radio"
      aria-checked={value === node}
      onClick={() => onChange(node)}
      className={cn('flex min-h-9 items-center gap-1.5 border px-2 py-1 text-left text-[12px] font-semibold leading-tight transition-colors', value === node ? 'border-tl-cyan bg-tl-cyan/15' : 'border-tl-line2 hover:bg-tl-hover')}
    >
      {number && <span className="tl-num text-[13px] text-tl-fg">{number}</span>}
      <span className={tone}>{name}</span>
    </button>
  );
  const side = (letter: 's' | 'h') => pins.map((p) => button(`${letter}${p.number}` as T, String(p.number), pinName(p), TEXT[p.role]));
  const grid = 'mt-1 grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-1';
  const caption = 'mt-1.5 text-[12px] text-tl-muted';
  return (
    <div role="radiogroup" aria-label={label}>
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{label}</div>
      {!connected && (
        <>
          <div className={caption}>{S.test.sensorSide}</div>
          <div role="group" aria-label={S.test.sensorSide} className={grid}>{side('s')}</div>
          <div className={caption}>{S.test.harnessSide}</div>
        </>
      )}
      <div role="group" aria-label={connected ? undefined : S.test.harnessSide} className={grid}>
        {side('h')}
        {button(chassis, '', S.test.chassis, 'text-tl-muted')}
      </div>
    </div>
  );
}
