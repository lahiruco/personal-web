'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useT } from '@/i18n/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { gridOf, rowAxis, type AnyMap, type CellRange } from '@/torquelab/engine/calibration';
import { heatRgb } from '@/torquelab/lib/heat';
import { fmt } from '@/torquelab/lib/format';

/** World-space size of the surface. */
const W = 4.2;
const D = 3;
const HT = 1.7;

interface Frame {
  px: (i: number) => number;
  pz: (j: number) => number;
  py: (v: number) => number;
  lo: number;
  hi: number;
}

function makeFrame(map: AnyMap, reference: AnyMap): Frame {
  const xs = map.x.values;
  const ys = rowAxis(map);
  const all = [...gridOf(map).flat(), ...gridOf(reference).flat()];
  let lo = Math.min(...all);
  let hi = Math.max(...all);
  if (hi - lo < 1e-9) hi = lo + 1;
  const nx = (v: number) => (xs.length > 1 ? (v - xs[0]) / (xs[xs.length - 1] - xs[0]) : 0.5);
  const nz = (v: number) => (ys.length > 1 ? (v - ys[0]) / (ys[ys.length - 1] - ys[0]) : 0.5);
  return {
    px: (i) => (nx(xs[i]) - 0.5) * W,
    pz: (j) => (nz(ys[j]) - 0.5) * D,
    py: (v) => ((v - lo) / (hi - lo)) * HT,
    lo,
    hi,
  };
}

/** Filled surface with heat-coloured vertices. */
function surfaceGeometry(map: AnyMap, f: Frame): THREE.BufferGeometry {
  const g = gridOf(map);
  const rows = g.length;
  const cols = g[0].length;
  const pos = new Float32Array(rows * cols * 3);
  const col = new Float32Array(rows * cols * 3);
  g.forEach((row, j) =>
    row.forEach((v, i) => {
      const k = (j * cols + i) * 3;
      pos[k] = f.px(i);
      pos[k + 1] = f.py(v);
      pos[k + 2] = f.pz(j);
      const [r, gg, b] = heatRgb((v - f.lo) / (f.hi - f.lo));
      col[k] = r / 255;
      col[k + 1] = gg / 255;
      col[k + 2] = b / 255;
    }),
  );
  const idx: number[] = [];
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i;
      idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Grid lines along both axes, lifted slightly to avoid z-fighting. */
function wireGeometry(map: AnyMap, f: Frame, lift = 0): THREE.BufferGeometry {
  const g = gridOf(map);
  const seg: number[] = [];
  const p = (i: number, j: number) => [f.px(i), f.py(g[j][i]) + lift, f.pz(j)];
  for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length - 1; i++) seg.push(...p(i, j), ...p(i + 1, j));
  for (let i = 0; i < g[0].length; i++) for (let j = 0; j < g.length - 1; j++) seg.push(...p(i, j), ...p(i, j + 1));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
  return geo;
}

/** Outline of the selected cells, following the surface. */
function selectionGeometry(map: AnyMap, f: Frame, s: CellRange): THREE.BufferGeometry {
  const g = gridOf(map);
  const pts: number[][] = [];
  const p = (i: number, j: number) => [f.px(i), f.py(g[j][i]) + 0.02, f.pz(j)];
  for (let i = s.x0; i <= s.x1; i++) pts.push(p(i, s.y0));
  for (let j = s.y0 + 1; j <= s.y1; j++) pts.push(p(s.x1, j));
  for (let i = s.x1 - 1; i >= s.x0; i--) pts.push(p(i, s.y1));
  for (let j = s.y1 - 1; j > s.y0; j--) pts.push(p(s.x0, j));
  const seg: number[] = [];
  for (let k = 0; k < pts.length; k++) seg.push(...pts[k], ...pts[(k + 1) % pts.length]);
  // A single cell: draw a small vertical marker instead of a degenerate loop.
  if (pts.length === 1) seg.push(...pts[0], pts[0][0], pts[0][1] + 0.35, pts[0][2]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
  return geo;
}

function baseGeometry(): THREE.BufferGeometry {
  const x = W / 2;
  const z = D / 2;
  const seg = [-x, 0, -z, x, 0, -z, x, 0, -z, x, 0, z, x, 0, z, -x, 0, z, -x, 0, z, -x, 0, -z, -x, 0, -z, -x, HT, -z];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
  return geo;
}

interface Label {
  pos: [number, number, number];
  text: string;
}

function makeLabels(map: AnyMap, f: Frame, decimals: number): Label[] {
  const xs = map.x.values;
  const ys = rowAxis(map);
  const out: Label[] = [0, Math.floor((xs.length - 1) / 2), xs.length - 1].map((i) => ({ pos: [f.px(i), -0.08, D / 2 + 0.25], text: fmt(xs[i]) }));
  out.push({ pos: [0, -0.08, D / 2 + 0.62], text: `${map.x.label} · ${map.x.unit}` });
  if (map.kind === '2d') {
    out.push({ pos: [W / 2 + 0.3, -0.08, f.pz(0)], text: fmt(ys[0], 1) });
    out.push({ pos: [W / 2 + 0.3, -0.08, f.pz(ys.length - 1)], text: fmt(ys[ys.length - 1], 1) });
    out.push({ pos: [W / 2 + 0.8, -0.08, 0], text: `${map.y.label} · ${map.y.unit}` });
  }
  out.push({ pos: [-W / 2, HT + 0.18, -D / 2], text: `${fmt(f.hi, decimals)} ${map.unit}` });
  out.push({ pos: [-W / 2 - 0.4, 0, -D / 2], text: fmt(f.lo, decimals) });
  return out;
}

/**
 * Positions plain DOM labels over the canvas by projecting their 3D anchor
 * points on every rendered frame (no extra React roots, unlike drei's Html).
 */
function LabelProjector({ labels, els }: { labels: Label[]; els: React.MutableRefObject<(HTMLSpanElement | null)[]> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    labels.forEach((l, k) => {
      const el = els.current[k];
      if (!el) return;
      v.set(...l.pos).project(camera);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      el.style.opacity = v.z < 1 ? '1' : '0';
    });
  });
  return null;
}

function Scene({ map, reference, selection, f }: { map: AnyMap; reference: AnyMap; selection: CellRange; f: Frame }) {
  const surface = useMemo(() => surfaceGeometry(map, f), [map, f]);
  const wire = useMemo(() => wireGeometry(map, f, 0.004), [map, f]);
  const stockWire = useMemo(() => wireGeometry(reference, f), [reference, f]);
  const sel = useMemo(() => selectionGeometry(map, f, selection), [map, f, selection]);
  const base = useMemo(() => baseGeometry(), []);

  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => wire.dispose(), [wire]);
  useEffect(() => () => stockWire.dispose(), [stockWire]);
  useEffect(() => () => sel.dispose(), [sel]);
  useEffect(() => () => base.dispose(), [base]);

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      <mesh geometry={surface}>
        <meshLambertMaterial vertexColors side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>
      <lineSegments geometry={wire}>
        <lineBasicMaterial color="#0a0c0f" transparent opacity={0.45} />
      </lineSegments>
      <lineSegments geometry={stockWire}>
        <lineBasicMaterial color="#9aa5b6" transparent opacity={0.35} />
      </lineSegments>
      <lineSegments geometry={sel}>
        <lineBasicMaterial color="#2ee6ff" />
      </lineSegments>
      <lineSegments geometry={base}>
        <lineBasicMaterial color="#2d3440" />
      </lineSegments>
    </>
  );
}

/**
 * Supplementary 3D view of a 2D map. The table remains the editing surface;
 * this view shows the map's shape, the stock surface (grey wireframe) and the
 * current selection (cyan outline).
 */
export function MapSurface3D({ map, reference, selection, decimals }: { map: AnyMap; reference: AnyMap; selection: CellRange; decimals: number }) {
  const t = useT();
  const f = useMemo(() => makeFrame(map, reference), [map, reference]);
  const labels = useMemo(() => makeLabels(map, f, decimals), [map, f, decimals]);
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <div>
      <div className="relative h-[320px] overflow-hidden border border-tl-line bg-tl-bg" aria-label={t(`${map.label} surface, 3D`)} role="img">
        <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [4.4, 3.6, 4.8], fov: 38 }} gl={{ antialias: true, alpha: true }}>
          <Scene map={map} reference={reference} selection={selection} f={f} />
          <LabelProjector labels={labels} els={els} />
          <OrbitControls makeDefault enableDamping={false} target={[0, HT * 0.35, 0]} minDistance={3.5} maxDistance={12} maxPolarAngle={Math.PI * 0.49} />
        </Canvas>
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {labels.map((l, k) => (
            <span
              key={k}
              ref={(el) => {
                els.current[k] = el;
              }}
              className="absolute left-0 top-0 select-none whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.08em] text-tl-muted"
              style={{ opacity: 0 }}
            >
              {t(l.text)}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-tl-dim">
        <span>{t('Coloured surface: current map')}</span>
        <span className="flex items-center gap-1.5">
          <span className="h-px w-4 bg-tl-steel" /> {t('Stock (wireframe)')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-px w-4 bg-tl-cyan" /> {t('Selection')}
        </span>
        <span className="ml-auto">{t('Drag to rotate · scroll to zoom · edit in the table above')}</span>
      </div>
    </div>
  );
}
