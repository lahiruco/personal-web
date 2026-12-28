'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  PER_DEG,
  TEETH,
  WHEEL,
  hallField,
  indexAt,
  signalPin,
  type CrankCycle,
  type CrankFault,
  type NodeId,
} from '@/torquelab/engine/sensors';
import type { CrankClock } from '@/torquelab/hooks/useCrankClock';
import { CRANKSHAFT, STATUS_TEXT } from '@/torquelab/data/sensors/crankshaft';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { PinTags } from './Pins';

/**
 * The scene is drawn once along the signal path: `s` runs from the wheel to
 * the injector, `n` across it. Wide screens show the path left to right;
 * phones show the same scene top to bottom.
 */
interface Layout {
  w: number;
  h: number;
  /** Wheel centre and the sensor's length along the path */
  c: number;
  len: number;
  conn: number;
  ecu0: number;
  ecu1: number;
  act: number;
}
const WIDE: Layout = { w: 780, h: 310, c: -10, len: 160, conn: 392, ecu0: 520, ecu1: 642, act: 700 };
const TALL: Layout = { w: 360, h: 596, c: -100, len: 142, conn: 278, ecu0: 426, ecu1: 508, act: 548 };
/** Where the signal path runs on the wide layout */
const MID = 152;
const R = 160;
const ROOT = 147;
const PIN = 48;
/** Crank degrees of signal history shown per unit of wire */
const DEG_PER_UNIT = 0.25;

const pinN = (type: CrankCycle['state']['type'], pin: number) => (type === 'hall' ? (pin - 2) * PIN : (pin - 1) * PIN);

function wheelPath(broken: boolean): string {
  const pt = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
  };
  let d = '';
  for (let k = 0; k < WHEEL.positions; k++) {
    const a = k * WHEEL.pitchDeg;
    const tooth = k < TEETH && !(broken && k === WHEEL.brokenTooth);
    const r = tooth ? R : ROOT;
    d += `${k ? 'L' : 'M'}${pt(ROOT, a - 1.6)}L${pt(r, a - 1.35)}L${pt(r, a + 1.35)}L${pt(ROOT, a + 1.6)}`;
  }
  return `${d}Z`;
}

interface Props {
  cycle: CrankCycle;
  clock: CrankClock;
  tall: boolean;
  focus: string;
  /** Show pins and probes */
  probes: { red: NodeId; black: NodeId } | null;
  onProbe: (which: 'red' | 'black', node: NodeId) => void;
  /** Show fault markers on the circuit */
  faults: CrankFault[] | null;
  onFault: (f: CrankFault | null) => void;
}

export const CrankStage = memo(function CrankStage({ cycle, clock, tall, focus, probes, onProbe, faults, onFault }: Props) {
  const L = tall ? TALL : WIDE;
  const { type, gapMm, connected, fault } = cycle.state;
  const hall = type === 'hall';
  const X = (s: number, n: number) => (tall ? n + L.w / 2 : s);
  const Y = (s: number, n: number) => (tall ? s : n + MID);
  const scene = tall ? `matrix(0 1 1 0 ${L.w / 2} 0)` : `translate(0 ${MID})`;

  const gapPx = 5 + gapMm * 9;
  const edge = L.c + R;
  const tip = edge + gapPx;
  const back = tip + L.len;
  const at = (f: number) => tip + L.len * f;
  const sig = signalPin(type);
  const sigN = pinN(type, sig);
  const openS = L.conn + 38;
  const sideS = L.conn + 76;
  const split = connected ? 0 : 15;
  const status = cycle.decoded.status;
  const alive = status === 'synchronised' || status === 'irregular';
  const broken = fault === 'broken-tooth';
  const teeth = useMemo(() => wheelPath(broken), [broken]);

  const svg = useRef<SVGSVGElement>(null);
  const wheel = useRef<SVGGElement>(null);
  const field = useRef<SVGGElement>(null);
  const contact = useRef<SVGLineElement>(null);
  const waveA = useRef<SVGGElement>(null);
  const waveB = useRef<SVGGElement>(null);
  const spray = useRef<SVGGElement>(null);

  // Everything that moves is read from the compiled cycle at the current crank angle.
  useEffect(() => {
    const sigPin = cycle.nodes[`h${sig}`].v;
    const sensorPin = connected ? sigPin : cycle.nodes[`s${sig}`].v;
    const other = hall ? null : connected ? cycle.nodes.h2.v : cycle.nodes.s2.v;
    const sensorSignal = (i: number) => sensorPin[i] - (other ? other[i] : 0);
    const lift = (v: number) => (hall ? (v / 5) * 15 : 17 * Math.tanh(v / 7));
    const cut = connected ? (fault === 'open-signal' ? openS - 9 : L.conn) : L.conn - split;
    const strength = hall ? hallField(gapMm) : Math.exp(-(gapMm - 1) / 1.4);
    const wave = (from: number, to: number, value: (i: number) => number, deg: number) => {
      let d = '';
      for (let s = from; s <= to; s += 1) {
        // The wire leaves the sensor near its axis and spreads out to its connector pin.
        const f = Math.min(1, (s - back) / Math.max(1, L.conn - back));
        const n = sigN * (0.35 + 0.65 * f) - lift(value(indexAt(deg - (s - back) * DEG_PER_UNIT)));
        d += `${d ? 'L' : 'M'}${s.toFixed(0)},${n.toFixed(1)}`;
      }
      return d;
    };
    const paint = (g: SVGGElement | null, d: string) => g?.childNodes.forEach((p) => (p as SVGPathElement).setAttribute('d', d));
    return clock.onFrame((deg) => {
      const i = Math.floor(deg * PER_DEG) % (360 * PER_DEG);
      wheel.current?.setAttribute('transform', `translate(${L.c} 0) rotate(${-deg})`);
      if (field.current) {
        const f = Math.min(1, cycle.flux[i] * strength);
        field.current.style.opacity = (0.18 + 0.82 * f).toFixed(2);
        field.current.style.strokeWidth = (1 + 1.3 * f).toFixed(2);
      }
      contact.current?.setAttribute('transform', cycle.hallOn[i] && status !== 'waiting' ? 'rotate(0)' : 'rotate(-28)');
      paint(waveA.current, wave(back, cut, sensorSignal, deg));
      paint(waveB.current, wave(connected && fault === 'open-signal' ? openS + 9 : L.conn + split, L.ecu0, (k) => cycle.ecu[k], deg));
      if (spray.current) spray.current.style.opacity = status === 'synchronised' && deg % 180 < 22 ? '1' : '0';
    });
  }, [clock, cycle, L, back, connected, fault, gapMm, hall, openS, sig, sigN, split, status]);

  const text = (s: number, n: number, value: string, o: { anchor?: 'start' | 'middle' | 'end'; size?: number; cls?: string; dy?: number; dx?: number } = {}) => (
    <text x={X(s, n) + (o.dx ?? 0)} y={Y(s, n) + (o.dy ?? 4)} textAnchor={o.anchor ?? 'middle'} fontSize={o.size ?? 13} className={o.cls ?? 'fill-tl-muted'}>
      {value}
    </text>
  );
  /** Leader line and label: above or below on wide screens, to the side on phones. */
  const label = (part: string, s: number, n: number, value: string, side: 1 | -1, anchor: 'start' | 'middle' = 'middle') => (
    <g className="sl-part" data-part={part} key={value}>
      <line x1={X(s, n)} y1={Y(s, n)} x2={X(s, side * 92)} y2={Y(s, side * 92)} className="stroke-tl-dim" strokeWidth={1} />
      {tall ? text(s, side * 97, value, { anchor: side > 0 ? 'start' : 'end' }) : text(s, side * 92, value, { dy: side > 0 ? 15 : -6, anchor })}
    </g>
  );

  const wire = (n: number, cls: string, open: boolean, bad = false) => (
    <g fill="none" strokeWidth={2}>
      <line x1={back} y1={n * 0.35} x2={L.conn - split} y2={n} className={cls} />
      {open ? (
        <>
          <line x1={L.conn + split} y1={n} x2={openS - 9} y2={n} className={cls} />
          <line x1={openS + 9} y1={n} x2={L.ecu0} y2={n} className={cls} strokeDasharray="2 4" />
        </>
      ) : bad ? (
        <>
          <line x1={L.conn + split} y1={n} x2={sideS - 14} y2={n} className={cls} />
          <polyline points={[-14, -10, -5, 0, 5, 10, 14].map((x, i) => `${sideS + x},${n + (i === 0 || i === 6 ? 0 : i % 2 ? -7 : 7)}`).join(' ')} className="stroke-tl-red" />
          <line x1={sideS + 14} y1={n} x2={L.ecu0} y2={n} className={cls} />
        </>
      ) : (
        <line x1={L.conn + split} y1={n} x2={L.ecu0} y2={n} className={cls} />
      )}
    </g>
  );
  const cross = (s: number, n: number) => (
    <path d={`M${s - 6},${n - 6}L${s + 6},${n + 6}M${s - 6},${n + 6}L${s + 6},${n - 6}`} className="stroke-tl-red" strokeWidth={2.5} />
  );
  const groundN = hall ? PIN : pinN(type, 2);

  // ── Pins and probes ─────────────────────────────────────────────────
  const pins: { id: NodeId; s: number; n: number; name: string }[] = [
    ...(hall ? [1, 2, 3] : [1, 2]).flatMap((p) => {
      const n = pinN(type, p);
      const h = { id: `h${p}` as NodeId, s: L.conn + split, n, name: String(p) };
      return connected ? [h] : [{ id: `s${p}` as NodeId, s: L.conn - split, n, name: String(p) }, h];
    }),
    { id: 'chassis', s: L.conn, n: 104, name: '' },
  ];
  const [drag, setDrag] = useState<{ which: 'red' | 'black'; x: number; y: number } | null>(null);
  const toSvg = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const probe = (which: 'red' | 'black', node: NodeId) => {
    const home = pins.find((p) => p.id === node) ?? pins[pins.length - 1];
    const dragging = drag?.which === which;
    const x = dragging ? drag.x : X(home.s, home.n);
    const y = dragging ? drag.y : Y(home.s, home.n);
    const dir = which === 'red' ? -1 : 1;
    return (
      <g
        key={which}
        transform={`translate(${x} ${y})`}
        className="cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = toSvg(e);
          if (p) setDrag({ which, ...p });
        }}
        onPointerMove={(e) => {
          const p = dragging ? toSvg(e) : null;
          if (p) setDrag({ which, ...p });
        }}
        onPointerCancel={() => setDrag(null)}
        onPointerUp={() => {
          if (!drag) return;
          const near = pins
            .map((p) => ({ id: p.id, d: Math.hypot(X(p.s, p.n) - drag.x, Y(p.s, p.n) - drag.y) }))
            .sort((a, b) => a.d - b.d)[0];
          setDrag(null);
          if (near.d < 40) onProbe(which, near.id);
        }}
      >
        <line x1={0} y1={0} x2={dir * 13} y2={18} className="stroke-tl-fg" strokeWidth={2} />
        <rect x={dir * 22 - 12} y={16} width={24} height={24} className={which === 'red' ? 'fill-tl-fg stroke-tl-fg' : 'fill-tl-bg stroke-tl-fg'} strokeWidth={1.5} />
        <text x={dir * 22} y={33.5} textAnchor="middle" fontSize={17} fontWeight={700} className={which === 'red' ? 'fill-tl-bg' : 'fill-tl-fg'}>
          {which === 'red' ? '+' : '−'}
        </text>
        <rect x={dir * 22 - 22} y={-6} width={44} height={52} fill="transparent" />
      </g>
    );
  };

  const marks: Record<CrankFault, [number, number]> = {
    'open-signal': [openS, sigN],
    'open-supply': [openS, -PIN],
    'open-ground': [openS, groundN],
    'short-supply': [sideS, sigN - PIN / 2],
    'short-ground': [sideS, sigN + PIN / 2],
    'high-resistance-ground': [sideS, groundN + 6],
    'broken-tooth': [edge - 30, 0],
  };
  const magnet: [number, number] = hall ? [0.16, 0.42] : [0.6, 0.84];
  const ecuMid = (L.ecu0 + L.ecu1) / 2;

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${L.w} ${L.h}`}
      className="sl-stage block h-auto w-full select-none"
      data-focus={focus}
      role="img"
      aria-label={S.stage.description(hall ? 'Hall' : 'inductive', STATUS_TEXT[status].short)}
    >
      <g transform={scene}>
        {/* Signal path, wheel to sensor: the physical half */}
        <line x1={Math.max(0, L.c)} y1={0} x2={back} y2={0} className="stroke-tl-cyan" strokeOpacity={0.35} strokeWidth={1.5} />

        {/* Target wheel */}
        <g className="sl-part" data-part="tooth">
          <g ref={wheel} transform={`translate(${L.c} 0)`}>
            <path d={teeth} className="fill-tl-hover stroke-tl-steel" strokeWidth={1.2} strokeLinejoin="round" />
            <circle r={118} className="fill-tl-panel stroke-tl-line2" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <circle key={a} cx={95 * Math.cos((a * Math.PI) / 180)} cy={95 * Math.sin((a * Math.PI) / 180)} r={9} className="fill-tl-bg stroke-tl-line2" />
            ))}
            {/* Marks the missing-tooth gap */}
            <path
              d={`M${132 * Math.cos((347 * Math.PI) / 180)},${132 * Math.sin((347 * Math.PI) / 180)}A132,132 0 0 1 ${132 * Math.cos((355 * Math.PI) / 180)},${132 * Math.sin((355 * Math.PI) / 180)}`}
              fill="none"
              className="stroke-tl-cyan"
              strokeWidth={4}
            />
            {broken && <circle cx={-(R - 6)} cy={0} r={7} className="fill-none stroke-tl-red" strokeWidth={2} />}
          </g>
        </g>

        {/* Sensor cutaway */}
        <path
          d={`M${tip},-30H${at(0.58)}V-44H${at(0.68)}V-30H${back}V30H${at(0.68)}V44H${at(0.58)}V30H${tip}Z`}
          className="fill-tl-raised stroke-tl-steel"
          strokeWidth={1.4}
        />
        {hall ? (
          <>
            <g className="sl-part" data-part="magnet">
              <rect x={at(magnet[0])} y={-17} width={L.len * 0.13} height={34} className="fill-tl-hover stroke-tl-steel" />
              <rect x={at(magnet[0] + 0.13)} y={-17} width={L.len * 0.13} height={34} className="fill-tl-line2 stroke-tl-steel" />
            </g>
            <g className="sl-part" data-part="chip">
              <rect x={tip + 5} y={-13} width={11} height={26} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.6} />
              <path d={`M${tip + 16},-7H${at(0.56)}M${tip + 16},7H${at(0.56)}`} fill="none" className="stroke-tl-dim" strokeWidth={1} />
            </g>
            <g className="sl-part" data-part="switch">
              <rect x={at(0.54)} y={-21} width={L.len * 0.32} height={42} className="fill-tl-bg stroke-tl-steel" />
              <circle cx={at(0.61)} cy={0} r={2.5} className="fill-tl-cyan" />
              <circle cx={at(0.78)} cy={0} r={2.5} className="fill-tl-cyan" />
              <g transform={`translate(${at(0.61)} 0)`}>
                <line ref={contact} x1={0} y1={0} x2={L.len * 0.17} y2={0} className="stroke-tl-cyan" strokeWidth={2.2} />
              </g>
              <path d={`M${at(0.86)},-${PIN * 0.35}H${back}M${at(0.86)},0H${back}M${at(0.86)},${PIN * 0.35}H${back}`} fill="none" className="stroke-tl-dim" strokeWidth={1.4} />
            </g>
          </>
        ) : (
          <>
            <g className="sl-part" data-part="magnet">
              <rect x={at(magnet[0])} y={-17} width={L.len * 0.12} height={34} className="fill-tl-hover stroke-tl-steel" />
              <rect x={at(magnet[0] + 0.12)} y={-17} width={L.len * 0.12} height={34} className="fill-tl-line2 stroke-tl-steel" />
              <rect x={tip} y={-7} width={L.len * magnet[0]} height={14} className="fill-tl-steel/40 stroke-tl-steel" />
            </g>
            <g className="sl-part" data-part="coil">
              {Array.from({ length: 9 }, (_, i) =>
                [-24, -15, 15, 24].map((n) => (
                  <circle key={`${i}${n}`} cx={at(0.09 + i * 0.052)} cy={n} r={3.4} className="fill-tl-bg stroke-tl-cyan" strokeWidth={1.2} />
                )),
              )}
              <path d={`M${at(0.53)},24H${at(0.88)}L${back},${PIN * 0.35}M${at(0.53)},-24H${at(0.88)}L${back},0`} fill="none" className="stroke-tl-dim" strokeWidth={1.4} />
            </g>
          </>
        )}

        {/* Magnetic field: always dashed green lines */}
        <g ref={field} fill="none" className="stroke-tl-green" strokeDasharray="5 3" strokeWidth={1.4} opacity={0.5}>
          {[1, 2, 3].flatMap((k) =>
            [-1, 1].map((d) => (
              <path
                key={`${k}${d}`}
                d={`M${at(magnet[0])},${d * k * 3}H${tip}L${edge - 3},${d * k * 3.6}C${edge - 6},${d * (30 + k * 9)} ${tip + 6},${d * (36 + k * 11)} ${at(0.3)},${d * (36 + k * 11)}C${at(magnet[1] + 0.1)},${d * (36 + k * 11)} ${at(magnet[1] + 0.12)},${d * k * 5} ${at(magnet[1])},${d * k * 4}`}
              />
            )),
          )}
        </g>

        {/* Wires: amber supply, grey ground, cyan signal */}
        {hall && wire(-PIN, 'stroke-tl-amber', fault === 'open-supply')}
        {wire(groundN, 'stroke-tl-steel', fault === 'open-ground', fault === 'high-resistance-ground')}
        <rect x={L.conn - 11 - split} y={(hall ? -PIN : 0) - 17} width={11} height={(hall ? 2 : 1) * PIN + 34} className="fill-tl-hover stroke-tl-line2" />
        <rect x={L.conn + split} y={(hall ? -PIN : 0) - 17} width={11} height={(hall ? 2 : 1) * PIN + 34} className="fill-tl-hover stroke-tl-line2" />
        {[waveA, waveB].map((ref, i) => (
          <g key={i} ref={ref} fill="none" className="stroke-tl-cyan" strokeLinejoin="round" opacity={alive || i === 0 ? 1 : 0.55}>
            {/* The soft glow is a wide faint stroke: cheaper than a filter on every frame */}
            <path strokeWidth={8} strokeOpacity={alive ? 0.16 : 0} />
            <path strokeWidth={2.2} />
          </g>
        ))}

        {/* Injected fault, exactly where it is */}
        {fault === 'open-signal' && cross(openS, sigN)}
        {fault === 'open-supply' && cross(openS, -PIN)}
        {fault === 'open-ground' && cross(openS, groundN)}
        {fault === 'short-ground' && <line x1={sideS} y1={sigN} x2={sideS} y2={groundN} className="stroke-tl-red" strokeWidth={3} />}
        {fault === 'short-supply' && <line x1={sideS} y1={sigN} x2={sideS} y2={sigN - PIN} className="stroke-tl-red" strokeWidth={3} />}

        {/* ECU and what it does */}
        <rect x={L.ecu0} y={-76} width={L.ecu1 - L.ecu0} height={152} className="fill-tl-raised stroke-tl-line2" strokeWidth={1.4} />
        <line
          x1={L.ecu1}
          y1={0}
          x2={L.act}
          y2={0}
          className={status === 'synchronised' ? 'sl-live stroke-tl-cyan' : 'stroke-tl-dim'}
          strokeWidth={2.2}
          strokeDasharray={status === 'synchronised' ? undefined : '3 5'}
        />
        <path d={`M${L.act},-9H${L.act + 20}L${L.act + 30},-3V3L${L.act + 20},9H${L.act}Z`} className="fill-tl-hover stroke-tl-steel" strokeWidth={1.3} />
        <g ref={spray} className="stroke-tl-amber" strokeWidth={2} strokeLinecap="round" opacity={0}>
          <path d={`M${L.act + 33},-3L${L.act + 45},-12M${L.act + 34},0H${L.act + 48}M${L.act + 33},3L${L.act + 45},12`} />
        </g>

        {probes && (
          <g>
            {pins.map((p) => (
              <circle key={p.id} cx={p.s} cy={p.n} r={8} className={p.id === 'chassis' ? 'fill-tl-bg stroke-tl-steel' : 'fill-tl-bg stroke-tl-fg'} strokeWidth={2} />
            ))}
          </g>
        )}
      </g>

      {/* ── Upright text ─────────────────────────────────────────── */}
      {label('tooth', edge - 6, tall ? 40 : -44, 'Tooth', tall ? 1 : -1)}
      {hall ? (
        <>
          {label('chip', tip + 10, tall ? -13 : 13, 'Hall chip', tall ? -1 : 1, 'start')}
          {label('magnet', at(0.29), tall ? 17 : -17, 'Magnet', tall ? 1 : -1)}
          {label('switch', at(0.7), tall ? -21 : 21, 'Switch', tall ? -1 : 1)}
        </>
      ) : (
        <>
          {label('magnet', at(0.05), tall ? -7 : 7, 'Iron core', tall ? -1 : 1, 'start')}
          {label('coil', at(0.3), tall ? 27 : -27, 'Coil', tall ? 1 : -1)}
          {label('magnet', at(0.72), tall ? -17 : 17, 'Magnet', tall ? -1 : 1)}
        </>
      )}
      {!tall && <line x1={X(edge + gapPx / 2, 34)} y1={Y(0, 34)} x2={X(edge + gapPx / 2, 34)} y2={Y(0, 118)} className="stroke-tl-steel" strokeWidth={1} />}
      <g className="tl-num" fontWeight={600}>
        {tall
          ? text(edge + 4, -118, `${fmt(gapMm, 1)} mm gap`, { cls: 'fill-tl-fg', size: 14, dy: -18, dx: 0 })
          : text(edge + gapPx / 2, 130, `${fmt(gapMm, 1)} mm gap`, { cls: 'fill-tl-fg', size: 15, dx: 8 })}
      </g>
      <PinTags pins={CRANKSHAFT.variants[type].pins} at={(p) => pinN(type, p)} gap={PIN} conn={L.conn} ecu={L.ecu0} tall={tall} X={X} Y={Y} numbers={!probes} />
      {fault === 'high-resistance-ground' && text(sideS + 8, groundN, '150 Ω', { cls: 'fill-tl-red', dy: tall ? 20 : 32, dx: tall ? 14 : 0, anchor: tall ? 'start' : 'middle' })}
      {fault === 'short-supply' && !hall && text(sideS, -PIN, '5 V', { cls: 'fill-tl-red', dy: tall ? 4 : -7, dx: tall ? -8 : 0, anchor: tall ? 'end' : 'middle' })}

      {text(ecuMid, 0, 'ECU', { size: 12, dy: -26 })}
      <g className="tl-num" fontWeight={700}>
        {text(ecuMid, 0, cycle.decoded.rpm === null ? '—' : fmt(cycle.decoded.rpm), { size: 28, dy: 4, cls: alive && cycle.decoded.rpm !== null ? 'fill-tl-cyan' : 'fill-tl-muted' })}
      </g>
      {text(ecuMid, 0, STATUS_TEXT[status].short, {
        size: 13,
        dy: 26,
        cls: status === 'synchronised' ? 'fill-tl-fg' : status === 'waiting' ? 'fill-tl-muted' : 'fill-tl-red',
      })}
      {tall ? text(L.act + 14, 58, STATUS_TEXT[status].action, { anchor: 'start' }) : text(L.act + 18, 30, STATUS_TEXT[status].action, { size: 12 })}

      {probes && (
        <g>
          {pins.map((p) => (
            <text key={p.id} x={X(p.s, p.n)} y={Y(p.s, p.n) + (p.name ? 4 : 0)} textAnchor="middle" fontSize={11} fontWeight={700} className="pointer-events-none fill-tl-fg">
              {p.name}
            </text>
          ))}
          {text(L.conn, 104, S.test.chassis, tall ? { dx: 0, dy: -13 } : { dy: 4, dx: -14, anchor: 'end' })}
          {probe('black', probes.black)}
          {probe('red', probes.red)}
        </g>
      )}

      {faults?.map((f) => {
        const [s, n] = marks[f];
        const on = fault === f;
        return (
          <g key={f} className="cursor-pointer" onClick={() => onFault(on ? null : f)}>
            <circle cx={X(s, n)} cy={Y(s, n)} r={22} fill="transparent" />
            {!on && <circle cx={X(s, n)} cy={Y(s, n)} r={7} className="fill-tl-bg stroke-tl-fg" strokeWidth={1.8} strokeDasharray="3 2" />}
          </g>
        );
      })}
    </svg>
  );
});
