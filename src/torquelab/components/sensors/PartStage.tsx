'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { sample, type PartFaultId, type PartModel, type PartNode } from '@/torquelab/engine/sensors';
import { namedPins, type PartSpec } from '@/torquelab/data/sensors/partSpec';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { PinTags } from './Pins';
import type { Recorder } from './recorder';
import { BACK, SPACING, type CutawayProps } from './parts/kit';

/**
 * One stage for every component. The cutaway fills s 0–290 along the signal
 * path and n −95 to 95 across it; the wires, ECU and result follow. Phones
 * show the same scene turned, so the path runs from top to bottom.
 */
const REACH = 100;
const WIDE = { w: 780, h: 310, conn: 372, ecu0: 520, ecu1: 648, act: 700 };
const TALL = { w: 360, h: 638, conn: 330, ecu0: 486, ecu1: 568, act: 602 };
const MID = 152;
/** Slow signals take about a second to travel the wire, so the eye can follow a change */
const SECONDS_PER_UNIT = 0.0045;
const ROLE = { supply: 'stroke-tl-amber', ground: 'stroke-tl-steel', signal: 'stroke-tl-cyan' } as const;

interface Props extends CutawayProps {
  model: PartModel;
  spec: PartSpec;
  Cutaway: React.ComponentType<CutawayProps>;
  tall: boolean;
  focus: string;
  recorder: Recorder | null;
  probes: { red: PartNode; black: PartNode } | null;
  onProbe: (which: 'red' | 'black', node: PartNode) => void;
  faults: PartFaultId[] | null;
  onFault: (f: PartFaultId | null) => void;
}

export const PartStage = memo(function PartStage({ model, spec, Cutaway, cycle, clock, tall, focus, recorder, probes, onProbe, faults, onFault }: Props) {
  const L = tall ? TALL : WIDE;
  const { connected, fault, key } = cycle.state;
  const { pins, wiring } = model;
  const X = (s: number, n: number) => (tall ? n + L.w / 2 : s);
  const Y = (s: number, n: number) => (tall ? s : n + MID);
  const scene = tall ? `matrix(0 1 1 0 ${L.w / 2} 0)` : `translate(0 ${MID})`;

  const gap = SPACING[pins.length];
  const pinN = (p: number) => (p - (pins.length + 1) / 2) * gap;
  const edgeN = pinN(pins.length);
  const chassisN = edgeN + (pins.length > 4 ? 36 : 46);
  const boxN = Math.max(76, edgeN + 18);
  const split = connected ? 0 : 14;
  const openS = L.conn + 26;
  const shortS = L.conn + 60;
  const supplyS = L.conn + (tall ? 92 : 80);
  const corrodedS = wiring.groundPin === wiring.pin ? L.conn + 76 : shortS;
  const status = spec.status[cycle.status];
  const good = cycle.healthy && key !== 'off';
  const live = pins.filter((p) => p.live);

  const svg = useRef<SVGSVGElement>(null);
  const waves = useRef<(SVGGElement | null)[]>([]);

  // The live wires carry the real signal, older the further it has travelled.
  useEffect(() => {
    const total = L.ecu0 - BACK;
    const turns = (model.wireTurns ?? 1) / total;
    const lift = gap >= 44 ? 15 : 12;
    const liveWires = pins.filter((p) => p.live);
    return clock.onFrame((deg) => {
      const turn = deg / 360;
      liveWires.forEach((p, w) => {
        const n1 = pinN(p.number);
        const cutHere = fault === 'open' && p.number === wiring.pin;
        const draw = (g: SVGGElement | null, node: string, from: number, to: number) => {
          const table = cycle.volts[node];
          let d = '';
          for (let s = from; s <= to; s++) {
            const far = p.fromEcu ? L.ecu0 - s : s - BACK;
            const v = recorder ? recorder.at(node, far * SECONDS_PER_UNIT) : sample(table, turn - far * turns);
            const f = Math.min(1, (s - BACK) / (L.conn - BACK));
            const n = n1 * (0.35 + 0.65 * f) - lift * Math.max(-1.1, Math.min(1.1, v / (p.scale ?? 5)));
            d += `${d ? 'L' : 'M'}${s},${n.toFixed(1)}`;
          }
          g?.childNodes.forEach((path) => (path as SVGPathElement).setAttribute('d', d));
        };
        const side = connected ? 'h' : 's';
        draw(waves.current[2 * w], `${side}${p.number}`, BACK, !connected ? L.conn - split : cutHere ? openS - 9 : L.conn);
        draw(waves.current[2 * w + 1], `e${p.number}`, cutHere ? openS + 9 : L.conn + split, L.ecu0);
      });
    });
    // pinN depends only on the model
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock, cycle, recorder, L, connected, fault, split, openS, model]);

  const text = (s: number, n: number, value: string, o: { anchor?: 'start' | 'middle' | 'end'; size?: number; cls?: string; dy?: number; dx?: number } = {}) => (
    <text x={X(s, n) + (o.dx ?? 0)} y={Y(s, n) + (o.dy ?? 4)} textAnchor={o.anchor ?? 'middle'} fontSize={o.size ?? 13} className={o.cls ?? 'fill-tl-muted'}>
      {value}
    </text>
  );

  // ── Pins and probes ─────────────────────────────────────────────────
  const nodes: { id: PartNode; s: number; n: number; name: string }[] = [
    ...pins.flatMap(({ number: p }) => {
      const h = { id: `h${p}`, s: L.conn + split, n: pinN(p), name: String(p) };
      return connected ? [h] : [{ id: `s${p}`, s: L.conn - split, n: pinN(p), name: String(p) }, h];
    }),
    { id: '0', s: L.conn, n: chassisN, name: '' },
  ];
  const [drag, setDrag] = useState<{ which: 'red' | 'black'; x: number; y: number } | null>(null);
  const toSvg = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const probe = (which: 'red' | 'black', node: PartNode) => {
    const home = nodes.find((p) => p.id === node) ?? nodes[nodes.length - 1];
    const dragging = drag?.which === which;
    const x = dragging ? drag.x : X(home.s, home.n);
    const y = dragging ? drag.y : Y(home.s, home.n);
    const dir = which === 'red' ? -1 : 1;
    // Near the lower edge the handle points up, so it stays in the picture.
    const up = y > L.h - 48 ? -1 : 1;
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
          const near = nodes.map((p) => ({ id: p.id, d: Math.hypot(X(p.s, p.n) - drag.x, Y(p.s, p.n) - drag.y) })).sort((a, b) => a.d - b.d)[0];
          setDrag(null);
          if (near.d < 40) onProbe(which, near.id);
        }}
      >
        <line x1={0} y1={0} x2={dir * 13} y2={up * 18} className="stroke-tl-fg" strokeWidth={2} />
        <rect x={dir * 22 - 12} y={up > 0 ? 16 : -40} width={24} height={24} className={which === 'red' ? 'fill-tl-fg stroke-tl-fg' : 'fill-tl-bg stroke-tl-fg'} strokeWidth={1.5} />
        <text x={dir * 22} y={up > 0 ? 33.5 : -22.5} textAnchor="middle" fontSize={17} fontWeight={700} className={which === 'red' ? 'fill-tl-bg' : 'fill-tl-fg'}>
          {which === 'red' ? '+' : '−'}
        </text>
        <rect x={dir * 22 - 22} y={up > 0 ? -6 : -46} width={44} height={52} fill="transparent" />
      </g>
    );
  };

  const faultN = pinN(wiring.pin);
  const rail = wiring.rail === 'r12' ? '12 V' : '5 V';
  const marks: Record<PartFaultId, [number, number]> = {
    open: [openS, faultN],
    'short-ground': [shortS, faultN + 20],
    'short-supply': [supplyS, faultN - 20],
    resistance: [corrodedS, pinN(wiring.groundPin)],
    part: spec.faultAt,
  };
  const ecuMid = (L.ecu0 + L.ecu1) / 2;
  const [action1, action2] = status.action.split(', ');

  return (
    <svg ref={svg} viewBox={`0 0 ${L.w} ${L.h}`} className="sl-stage block h-auto w-full select-none" data-focus={focus} role="img" aria-label={S.stage.partDescription(spec.name.toLowerCase(), status.short)}>
      <g transform={scene}>
        <Cutaway cycle={cycle} clock={clock} />

        {/* Supply and ground wires, and a faint 0 V line under each live wire */}
        {pins.map((p) => {
          const n = pinN(p.number);
          const cutHere = fault === 'open' && p.number === wiring.pin;
          const corroded = fault === 'resistance' && p.number === wiring.groundPin;
          const cls = p.live ? 'stroke-tl-dim' : ROLE[p.role];
          const w = p.live ? 1 : 2;
          return (
            <g key={p.number} fill="none" className={cls} strokeWidth={w} strokeDasharray={p.live ? '2 4' : undefined}>
              <line x1={BACK} y1={n * 0.35} x2={L.conn - split} y2={n} />
              <line x1={L.conn + split} y1={n} x2={cutHere ? openS - 9 : corroded ? corrodedS - 12 : L.ecu0} y2={n} />
              {cutHere && <line x1={openS + 9} y1={n} x2={L.ecu0} y2={n} />}
              {corroded && (
                <>
                  <line x1={corrodedS + 12} y1={n} x2={L.ecu0} y2={n} />
                  <polyline points={[-12, -9, -4.5, 0, 4.5, 9, 12].map((x, i) => `${corrodedS + x},${n + (i === 0 || i === 6 ? 0 : i % 2 ? -7 : 7)}`).join(' ')} className="stroke-tl-red" strokeWidth={2} strokeDasharray="none" />
                </>
              )}
            </g>
          );
        })}
        {[-11 - split, split].map((x) => (
          <rect key={x} x={L.conn + x} y={-edgeN - 16} width={11} height={2 * edgeN + 32} className="fill-tl-hover stroke-tl-line2" />
        ))}
        {live.flatMap((p, w) =>
          [0, 1].map((half) => (
            <g key={`${p.number}${half}`} ref={(el) => void (waves.current[2 * w + half] = el)} fill="none" className="stroke-tl-cyan" strokeLinejoin="round" opacity={good || half === 0 ? 1 : 0.55}>
              <path strokeWidth={8} strokeOpacity={good ? 0.16 : 0} />
              <path strokeWidth={2.2} />
            </g>
          )),
        )}

        {/* The injected fault, exactly where it is */}
        <g fill="none" className="stroke-tl-red" strokeWidth={2.5}>
          {fault === 'open' && <path d={`M${openS - 6},${faultN - 6}l12,12m-12,0l12,-12`} />}
          {fault === 'short-ground' && <path d={`M${shortS},${faultN}v20m-9,0h18m-14,4h10m-7,4h4`} />}
          {fault === 'short-supply' && <path d={`M${supplyS},${faultN}v-20m-8,0h16`} />}
        </g>

        <rect x={L.ecu0} y={-boxN} width={L.ecu1 - L.ecu0} height={2 * boxN} className="fill-tl-raised stroke-tl-line2" strokeWidth={1.4} />
        <line x1={L.ecu1} y1={0} x2={L.act} y2={0} className={good ? 'sl-live stroke-tl-cyan' : 'stroke-tl-dim'} strokeWidth={2.2} strokeDasharray={good ? undefined : '3 5'} />
        <path d={`M${L.act},-8L${L.act + 14},0L${L.act},8Z`} className={good ? 'fill-tl-cyan' : 'fill-tl-dim'} />

        {probes && nodes.map((p) => <circle key={p.id} cx={p.s} cy={p.n} r={8} className={p.id === '0' ? 'fill-tl-bg stroke-tl-steel' : 'fill-tl-bg stroke-tl-fg'} strokeWidth={2} />)}
      </g>

      {/* ── Upright text ─────────────────────────────────────────── */}
      {spec.labels.map((l) => (
        <g className="sl-part" data-part={l.part} key={l.text}>
          <line x1={X(l.s, l.n)} y1={Y(l.s, l.n)} x2={X(l.s, l.side * REACH)} y2={Y(l.s, l.side * REACH)} className="stroke-tl-dim" strokeWidth={1} />
          {tall
            ? text(l.s, l.side * (REACH + 4), l.text, { anchor: l.side > 0 ? 'start' : 'end', size: 12 })
            : text(Math.max(l.s, l.text.length * 3.6), l.side * REACH, l.text, { dy: l.side > 0 ? 15 : -6 })}
        </g>
      ))}
      <PinTags pins={namedPins(model, spec)} at={pinN} gap={gap} conn={L.conn} ecu={L.ecu0} tall={tall} X={X} Y={Y} numbers={!probes} />
      {fault === 'short-supply' && text(supplyS, faultN - 20, rail, { cls: 'fill-tl-red', dy: tall ? 4 : -5, dx: tall ? -5 : wiring.rail === 'r12' ? -6 : 4, anchor: tall ? 'end' : 'middle' })}
      {fault === 'resistance' && text(corrodedS, pinN(wiring.groundPin), `${wiring.ohm} Ω`, { cls: 'fill-tl-red', dy: tall ? 4 : wiring.groundPin === wiring.pin ? 33 : wiring.groundPin < wiring.pin ? -12 : 21, dx: tall ? 12 : wiring.groundPin === wiring.pin ? 14 : 0, anchor: tall ? 'start' : 'middle' })}

      {text(ecuMid, 0, 'ECU', { size: 12, dy: -26 })}
      <text x={X(ecuMid, 0)} y={Y(ecuMid, 0) + 4} textAnchor="middle" className={`tl-num ${good && cycle.value !== null ? 'fill-tl-cyan' : 'fill-tl-muted'}`} fontSize={27} fontWeight={700}>
        {cycle.value === null ? '—' : fmt(cycle.value, spec.ecu.decimals)}
        {cycle.value !== null && spec.ecu.unit && <tspan fontSize={13} fontWeight={600} className="fill-tl-muted"> {spec.ecu.unit}</tspan>}
      </text>
      {text(ecuMid, 0, status.short, { size: 13, dy: 26, cls: cycle.healthy ? 'fill-tl-fg' : 'fill-tl-red' })}
      {[action1, action2].map((a, i) =>
        a ? <g key={a}>{tall ? text(L.act + 8, 18, a, { anchor: 'start', dy: 4 + i * 15 }) : text(L.act + 14, 26 + i * 15, a, { size: 12 })}</g> : null,
      )}

      {probes && (
        <g>
          {nodes.map((p) => (
            <text key={p.id} x={X(p.s, p.n)} y={Y(p.s, p.n) + 4} textAnchor="middle" fontSize={11} fontWeight={700} className="pointer-events-none fill-tl-fg">
              {p.name}
            </text>
          ))}
          {text(L.conn, chassisN, S.test.chassis, tall ? { dy: -13 } : { dx: -14, anchor: 'end' })}
          {probe('black', probes.black)}
          {probe('red', probes.red)}
        </g>
      )}

      {faults?.map((f) => {
        const [s, n] = marks[f];
        const on = fault === f;
        return (
          <g key={f} className="cursor-pointer" onClick={() => onFault(on ? null : f)}>
            <circle cx={X(s, n)} cy={Y(s, n)} r={18} fill="transparent" />
            {!on && <circle cx={X(s, n)} cy={Y(s, n)} r={7} className="fill-tl-bg stroke-tl-fg" strokeWidth={1.8} strokeDasharray="3 2" />}
          </g>
        );
      })}
    </svg>
  );
});
