"use client";

import { useT } from '@/i18n/client';
import type {
  ModelReadouts,
  SectionLayout,
} from "@/torquelab/clutch/calc/model";
import { SECTION_SCALE } from "@/torquelab/clutch/calc/model";
import { num } from "@/torquelab/clutch/lib/format";
import { ArrowDefs } from "../figures/svg";
import { Part, type SelectProps } from "./Selectable";

export interface ShowFlags {
  forces: boolean;
  radii: boolean;
  surfaces: boolean;
}

const C = 205; // shaft axis y
const SHAFT_END = 330;

interface HalfProps extends SelectProps {
  l: SectionLayout;
  focusable: boolean;
  surfaces: boolean;
}

/** One half of the section (above the axis), in height-above-axis coordinates. */
function Half({ l, focusable, selected, onSelect, surfaces }: HalfProps) {
  const y = (h: number) => C - h;
  const sel = { selected, onSelect, focusable };
  const dx = l.discX;
  const pp = l.ppX;
  return (
    <g>
      {/* Crankshaft flange (part of the engine side, not selectable) */}
      <rect
        x={20}
        y={y(26)}
        width={50}
        height={26}
        className="fill-cl-metal2 stroke-cl-line2"
      />
      <Part id="shaft" {...sel}>
        <rect
          x={100}
          y={y(10)}
          width={SHAFT_END - 100}
          height={10}
          className="fill-cl-metal2 stroke-cl-line2"
        />
      </Part>
      <Part id="flywheel" {...sel}>
        <path
          d={`M70,${y(0)} V${y(l.flywheelTop)} H${l.flywheelFaceX} V${y(14)} H104 V${y(0)} Z`}
          className="fill-cl-metal stroke-cl-line2"
        />
        <rect
          x={72}
          y={y(l.flywheelTop + 10)}
          width={28}
          height={10}
          className="fill-cl-metal2 stroke-cl-line2"
        />
      </Part>
      <Part id="disc" {...sel}>
        <rect
          x={dx - 6}
          y={y(28)}
          width={l.facing * 2 + l.carrier + 12}
          height={18}
          className="fill-cl-metal2 stroke-cl-line2"
        />
        <rect
          x={dx + l.facing}
          y={y(l.RO)}
          width={l.carrier}
          height={l.RO - 28}
          className="fill-cl-metal2 stroke-cl-line2"
        />
      </Part>
      {l.RI > 52 && (
        <Part id="damper" {...sel}>
          <rect
            x={dx + l.facing - 5}
            y={y(46)}
            width={l.carrier + 10}
            height={11}
            rx={2}
            className="fill-cl-raised stroke-cl-amber"
            strokeWidth={1.3}
          />
          {[0, 4, 8].map((o) => (
            <line
              key={o}
              x1={dx + l.facing - 3 + o}
              x2={dx + l.facing - 1 + o}
              y1={y(45)}
              y2={y(36)}
              className="stroke-cl-amber"
            />
          ))}
        </Part>
      )}
      <Part id="facings" {...sel}>
        <rect
          x={dx}
          y={y(l.RO)}
          width={l.facing}
          height={l.RO - l.RI}
          className="fill-cl-facing"
        />
        <rect
          x={dx + l.facing + l.carrier}
          y={y(l.RO)}
          width={l.facing}
          height={l.RO - l.RI}
          className="fill-cl-facing"
        />
        {surfaces && (
          <>
            <line
              x1={dx}
              x2={dx}
              y1={y(l.RO)}
              y2={y(l.RI)}
              className="stroke-cl-accent"
              strokeWidth={2.5}
            />
            <line
              x1={dx + 2 * l.facing + l.carrier}
              x2={dx + 2 * l.facing + l.carrier}
              y1={y(l.RO)}
              y2={y(l.RI)}
              className="stroke-cl-accent"
              strokeWidth={2.5}
            />
          </>
        )}
      </Part>
      <Part id="pressurePlate" {...sel}>
        <path
          d={`M${pp},${y(l.ppBottom)} V${y(l.ppTop)} H${pp + 28} V${y(l.RO + 6)} H${pp + 34} V${y(l.RO - 4)} H${pp + 28} V${y(l.ppBottom)} Z`}
          className="fill-cl-metal stroke-cl-line2"
        />
      </Part>
      <Part id="cover" {...sel}>
        <path
          d={`M${l.flywheelFaceX},${y(l.flywheelTop)} H${l.flywheelFaceX + 8} V${y(l.coverTop + 4)} H${l.pivot.x + 8} V${y(l.pivot.h - 8)} H${l.pivot.x + 3} V${y(l.coverTop)} H${l.flywheelFaceX + 4} V${y(l.flywheelTop)} Z`}
          className="fill-cl-metal2 stroke-cl-line2"
        />
        <circle
          cx={l.pivot.x - 4}
          cy={y(l.pivot.h + 4)}
          r={2.6}
          className="fill-cl-raised stroke-cl-dim"
        />
        <circle
          cx={l.pivot.x + 4}
          cy={y(l.pivot.h - 4)}
          r={2.6}
          className="fill-cl-raised stroke-cl-dim"
        />
      </Part>
      <Part id="diaphragm" {...sel}>
        <polyline
          points={`${l.rim.x},${y(l.rim.h)} ${l.pivot.x},${y(l.pivot.h)} ${l.tip.x},${y(l.tip.h)}`}
          className="fill-none stroke-cl-green"
          strokeWidth={4.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Part>
      <Part id="bearing" {...sel}>
        <rect
          x={l.bearingX}
          y={y(40)}
          width={24}
          height={20}
          className="fill-cl-raised stroke-cl-muted"
        />
        <circle
          cx={l.bearingX + 12}
          cy={y(30)}
          r={4.5}
          className="fill-none stroke-cl-muted"
        />
      </Part>
      <rect
        x={232}
        y={y(17)}
        width={SHAFT_END - 232}
        height={5}
        className="fill-cl-line2"
      />
    </g>
  );
}

/** Vertical radius dimension from the axis to height h, with an extension line from the facing. */
function Dim({
  x,
  h,
  sym,
  mm,
  line,
  text,
  marker,
  fromX,
  narrow,
}: {
  x: number;
  h: number;
  sym: string;
  mm: number;
  line: string;
  text: string;
  marker: string;
  fromX: number;
  narrow: boolean;
}) {
  const t = useT();
  return (
    <g>
      <line
        x1={fromX}
        x2={x + 4}
        y1={C - h}
        y2={C - h}
        className={line}
        strokeDasharray="2 3"
        strokeWidth={0.8}
      />
      <line
        x1={x}
        x2={x}
        y1={C}
        y2={C - h}
        className={line}
        strokeWidth={1.4}
        markerEnd={marker}
      />
      <text
        x={x}
        y={C + (narrow ? 18 : 14)}
        textAnchor="middle"
        className={text}
        fontSize={narrow ? 15 : 10}
        fontWeight={600}
      >
        {t(sym)}
      </text>
      {!narrow && (
        <text
          x={x}
          y={C + 26}
          textAnchor="middle"
          className={text}
          fontSize={10}
        >
          {t(num(mm, 1))}
        </text>
      )}
      {/* Wider hit area */}
      <rect
        x={x - 10}
        y={C - h}
        width={20}
        height={h + 30}
        fill="transparent"
      />
    </g>
  );
}

export function SectionView({
  l,
  r,
  e,
  show,
  selected,
  onSelect,
  W,
  narrow = false,
}: SelectProps & {
  l: SectionLayout;
  r: ModelReadouts;
  e: number;
  show: ShowFlags;
  W: number;
  narrow?: boolean;
}) {
  const t = useT();
  /** Phone layout: larger text, fewer labels (values are in the readouts below the drawing). */
  const f = narrow ? 1.35 : 1;
  const id = "csv";
  const y = (h: number) => C - h;
  const RM = r.rm * 1000 * SECTION_SCALE;
  const wLen = 14 + 34 * Math.min(1, r.wApplied / 10000);
  const sel = { selected, onSelect };
  const ifaceX = [l.discX, l.discX + 2 * l.facing + l.carrier];
  return (
    <svg
      viewBox="0 0 450 420"
      className="cl-svg h-auto w-full touch-manipulation"
      role="group"
      aria-label={t('Clutch cross-section. Select a part to read about it.')}
    >
      <ArrowDefs id={id} />
      <text
        x={20}
        y={18}
        className="fill-cl-dim"
        fontSize={10.5 * f}
        fontWeight={600}
        letterSpacing="0.12em"
      >
        {t('SIDE VIEW (SECTION)')}
      </text>
      <text x={20} y={narrow ? 40 : 34} className="fill-cl-dim" fontSize={10 * f}>
        {t('engine ← → gearbox · movement exaggerated')}
      </text>

      <Half
        l={l}
        focusable
        selected={selected}
        onSelect={onSelect}
        surfaces={show.surfaces}
      />
      <g transform={`translate(0 ${2 * C}) scale(1 -1)`}>
        <Half
          l={l}
          focusable={false}
          selected={selected}
          onSelect={onSelect}
          surfaces={show.surfaces}
        />
      </g>
      <line
        x1={12}
        x2={SHAFT_END + 6}
        y1={C}
        y2={C}
        className="stroke-cl-dim"
        strokeDasharray="14 4 3 4"
        strokeWidth={0.9}
        pointerEvents="none"
      />

      {/* Rotation direction */}
      <path
        d={`M34,${C - 44} A16,9 0 1,0 56,${C - 44}`}
        className="fill-none stroke-cl-violet"
        strokeWidth={1.6}
        markerEnd={`url(#${id}-violet)`}
      />
      <text x={24} y={C - 58} className="fill-cl-violet" fontSize={10.5 * f}>
        ω
      </text>

      {show.forces && (
        <>
          {/* Clamping force on the pressure plate, both halves */}
          {r.wApplied > 0 && (
            <Part id="clampForce" {...sel}>
              {[1, -1].map((s) => (
                <line
                  key={s}
                  x1={l.ppX + 30 + wLen}
                  x2={l.ppX + 31}
                  y1={C - s * ((l.ppBottom + l.ppTop) / 2 - 8)}
                  y2={C - s * ((l.ppBottom + l.ppTop) / 2 - 8)}
                  className="stroke-cl-accent"
                  strokeWidth={2.6}
                  markerEnd={`url(#${id}-accent)`}
                />
              ))}
              <text
                x={l.pivot.x + 14}
                y={C - l.coverTop - 2}
                className="fill-cl-accent"
                fontSize={12 * f}
                fontWeight={700}
              >
                W {t(num(r.wApplied, 0))} N
              </text>
              <rect
                x={l.ppX + 28}
                y={C - l.ppTop}
                width={wLen + 8}
                height={l.ppTop - l.ppBottom}
                fill="transparent"
              />
            </Part>
          )}
          {/* Friction force at each interface, tangential: out of the page at the top, into it at the bottom */}
          {r.fLimit > 0 && (
            <Part id="frictionForce" {...sel}>
              {ifaceX.map((x) => (
                <g key={x}>
                  <circle
                    cx={x}
                    cy={y(RM)}
                    r={5.5}
                    className="fill-cl-bg stroke-cl-amber"
                    strokeWidth={1.6}
                  />
                  <circle cx={x} cy={y(RM)} r={1.6} className="fill-cl-amber" />
                  <circle
                    cx={x}
                    cy={C + RM}
                    r={5.5}
                    className="fill-cl-bg stroke-cl-amber"
                    strokeWidth={1.6}
                  />
                  <path
                    d={`M${x - 3.2},${C + RM - 3.2} l6.4,6.4 M${x + 3.2},${C + RM - 3.2} l-6.4,6.4`}
                    className="stroke-cl-amber"
                    strokeWidth={1.4}
                  />
                </g>
              ))}
              <text
                x={l.discX - 40}
                y={y(RM) + 4}
                textAnchor="end"
                className="fill-cl-amber"
                fontSize={11 * f}
                fontWeight={600}
              >
                F
              </text>
            </Part>
          )}
        </>
      )}

      {show.radii && (
        <>
          <Part id="radii" {...sel}>
            <Dim
              x={352}
              h={l.RI}
              sym="Rᵢ"
              mm={r.ri * 1000}
              line="stroke-cl-violet"
              text="fill-cl-violet"
              marker={`url(#${id}-violet)`}
              fromX={l.discX + 22}
              narrow={narrow}
            />
            <Dim
              x={412}
              h={l.RO}
              sym="Rₒ"
              mm={r.ro * 1000}
              line="stroke-cl-fg"
              text="fill-cl-fg"
              marker={`url(#${id}-fg)`}
              fromX={l.discX + 22}
              narrow={narrow}
            />
          </Part>
          <Part id="meanRadius" {...sel}>
            <Dim
              x={382}
              h={RM}
              sym="Rₘ"
              mm={r.rm * 1000}
              line="stroke-cl-accent"
              text="fill-cl-accent"
              marker={`url(#${id}-accent)`}
              fromX={l.discX + 22}
              narrow={narrow}
            />
          </Part>
          {!narrow && (
            <text
              x={382}
              y={C + 40}
              textAnchor="middle"
              className="fill-cl-dim"
              fontSize={9.5}
              pointerEvents="none"
            >
              mm
            </text>
          )}
        </>
      )}

      {/* Status line (the state badge above the drawing replaces it on phones) */}
      {!narrow && (
        <text x={20} y={410} className="fill-cl-dim" fontSize={10.5 * f}>
          {t(e >= 0.999
            ? "Engaged: spring clamps the disc, no gaps."
            : e <= 0.001
              ? `Disengaged: bearing pushes the fingers, gaps open (W = 0 of ${num(W, 0)} N).`
              : "Slipping: partial clamping force, the disc turns slower than the flywheel.")}
        </text>
      )}
    </svg>
  );
}
