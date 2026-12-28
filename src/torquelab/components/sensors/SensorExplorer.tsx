'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ComponentKind, Principle, VehicleSystem } from '@/torquelab/engine/sensors';
import type { SensorEntry } from '@/torquelab/data/sensors';
import type { Wave } from '@/torquelab/data/sensors/waves';
import { MAP_POINTS, MAP_SIZE } from '@/torquelab/data/sensors/map';
import { KIND_LABEL, PRINCIPLE_LABEL, SYSTEM_LABEL } from '@/torquelab/data/sensors/labels';
import { NO_FILTER, matchedCode, matchesFilter, type SensorFilter } from '@/torquelab/data/sensors/search';
import { S } from '@/torquelab/data/sensors/strings';
import { getModule, TL_BASE } from '@/torquelab/lib/navigation';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { cn } from '@/torquelab/lib/cn';
import { PageHeader, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { VehicleMap } from './VehicleMap';
import { chip } from './controls';

export type ExplorerItem = SensorEntry & { wave: Wave };

const T = S.explorer;
const SYSTEMS = Object.keys(SYSTEM_LABEL) as VehicleSystem[];
const KINDS = Object.keys(KIND_LABEL) as ComponentKind[];
const href = (slug: string) => `${TL_BASE}/sensors/${slug}`;

/** Circle for a sensor, diamond for an actuator, so shape carries the meaning too. */
function Shape({ kind, on = false }: { kind: ComponentKind; on?: boolean }) {
  return <span aria-hidden className={cn('block h-[18px] w-[18px] shrink-0 border-2 transition-colors duration-200', kind === 'sensor' ? 'rounded-full' : 'rotate-45 scale-[0.85]', on ? 'border-tl-cyan bg-tl-cyan' : 'border-tl-cyan bg-tl-bg')} />;
}

function WaveView({ wave }: { wave: Wave }) {
  const w = 240;
  const h = 56;
  const n = wave.points.length;
  // Drawn twice, side by side, so it can scroll without a jump.
  const d = [...wave.points, ...wave.points, wave.points[0]].map((v, i) => `${i ? 'L' : 'M'}${((i / n) * w).toFixed(1)},${(h - 5 - v * (h - 10)).toFixed(1)}`).join('');
  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full border border-tl-line bg-tl-bg" aria-hidden>
        <g className="sl-scroll"><path d={d} fill="none" className="stroke-tl-cyan" strokeWidth={1.8} strokeLinejoin="round" /></g>
      </svg>
      <figcaption className="mt-1 text-[11.5px] text-tl-muted">{wave.sweep ? T.waveSweep : T.wave}</figcaption>
    </figure>
  );
}

export function SensorExplorer({ items }: { items: ExplorerItem[] }) {
  const [filter, setFilter] = useState<SensorFilter>(NO_FILTER);
  const set = (p: Partial<SensorFilter>) => setFilter((f) => ({ ...f, ...p }));
  const [active, setActive] = useState(items[0].slug);
  // null until we know the screen size; the stylesheet decides until then
  const [map, setMap] = useState<boolean | null>(null);
  useEffect(() => setMap(window.matchMedia('(min-width: 768px)').matches), []);
  const [mapRef, mapWidth] = useElementWidth<HTMLDivElement>(700);
  const tall = mapWidth < 560;
  // Phones keep the filters folded away, so the list starts on the first screen.
  const [open, setOpen] = useState(false);
  const fold = open ? undefined : 'max-sm:hidden';
  const list = useRef<HTMLHeadingElement>(null);

  const shown = useMemo(() => items.filter((e) => matchesFilter(e, filter)), [items, filter]);
  const filtered = filter.system !== null || filter.kind !== null || filter.principle !== null || filter.query !== '';
  // The preview follows the filters: it never shows a component that is dimmed on the map.
  const pool = shown.length ? shown : items;
  const current = pool.find((e) => e.slug === active) ?? pool[0];
  const principles = useMemo(() => [...new Set(items.flatMap((e) => e.principles))], [items]);

  const group = 'flex flex-wrap gap-1.5';
  const caption = 'mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim';

  return (
    <div className="sl-root space-y-5">
      <PageHeader code={getModule('sensors').code} eyebrow="TorqueLab" title={T.title} description={T.intro} actions={<SimulatedTag />} />

      <section aria-label={T.filters} className="grid gap-4 border border-tl-line bg-tl-panel p-4 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="block lg:col-span-3 xl:col-span-1">
          <span className={caption}>{T.search}</span>
          <span className="flex h-11 items-center border border-tl-line2 bg-tl-bg focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-tl-cyan">
            <Search size={16} className="ml-3 shrink-0 text-tl-dim" aria-hidden />
            <input type="search" value={filter.query} onChange={(e) => set({ query: e.target.value })} placeholder={T.placeholder} className="h-full w-full min-w-0 bg-transparent px-2.5 text-[16px] text-tl-fg !outline-none placeholder:text-tl-dim sm:text-[14px] [&::-webkit-search-cancel-button]:appearance-none" />
          </span>
        </label>
        <button type="button" aria-expanded={open} className={chip(open, 'w-full sm:hidden')} onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={14} aria-hidden /> {T.filters}
        </button>
        <div role="radiogroup" aria-label={T.type} className={fold}>
          <span className={caption}>{T.type}</span>
          <div className={group}>
            {[null, ...KINDS].map((k) => (
              <button key={k ?? 'all'} type="button" role="radio" aria-checked={filter.kind === k} className={chip(filter.kind === k, 'sm:h-11')} onClick={() => set({ kind: k })}>
                {k && <span className="mr-1 scale-75"><Shape kind={k} on={filter.kind === k} /></span>}
                {k ? KIND_LABEL[k] : T.all}
              </button>
            ))}
          </div>
        </div>
        <label className={cn('block', fold)}>
          <span className={caption}>{T.principle}</span>
          <select value={filter.principle ?? ''} onChange={(e) => set({ principle: (e.target.value || null) as Principle | null })} className="h-11 w-full border border-tl-line2 bg-tl-bg px-2.5 text-[14px] text-tl-fg">
            <option value="">{T.any}</option>
            {principles.map((p) => <option key={p} value={p}>{PRINCIPLE_LABEL[p]}</option>)}
          </select>
        </label>
        <div role="radiogroup" aria-label={T.system} className={cn('lg:col-span-3', fold)}>
          <span className={caption}>{T.system}</span>
          <div className={group}>
            {[null, ...SYSTEMS].map((s) => {
              const n = s ? items.filter((e) => e.system === s).length : items.length;
              return (
                <button key={s ?? 'all'} type="button" role="radio" aria-checked={filter.system === s} disabled={n === 0} className={chip(filter.system === s)} onClick={() => set({ system: s })}>
                  {s ? SYSTEM_LABEL[s] : T.all} <span className="tl-num font-medium opacity-80">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-[14px] text-tl-muted">{T.count(shown.length, items.length)}</p>
        <div className="flex gap-1.5">
          {filtered && <button type="button" className={chip(false)} onClick={() => setFilter(NO_FILTER)}><X size={14} aria-hidden /> {T.clear}</button>}
          <button type="button" aria-expanded={map ?? false} aria-controls="sl-map" className={chip(false)} onClick={() => setMap(!map)}>{map ? T.hideMap : T.showMap}</button>
        </div>
      </div>

      <section id="sl-map" aria-label={T.map} className={cn('grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]', map === null ? 'max-md:hidden' : !map && 'hidden')}>
        <div className="min-w-0 border border-tl-line bg-tl-panel p-3">
          <button type="button" className="sr-only focus:not-sr-only focus:mb-3 focus:inline-block focus:border focus:border-tl-cyan focus:px-3 focus:py-2 focus:text-[13px] focus:text-tl-fg" onClick={() => list.current?.focus()}>{T.skip}</button>
          <div ref={mapRef} className="relative">
            <VehicleMap tall={tall} active={current.slug} actuator={current.kind === 'actuator'} />
            {items.map((e) => {
              const [x, y] = MAP_POINTS[e.slug];
              const left = tall ? (MAP_SIZE.width / 2 - y) / MAP_SIZE.width : x / MAP_SIZE.length;
              const top = tall ? x / MAP_SIZE.length : (y + MAP_SIZE.width / 2) / MAP_SIZE.width;
              const on = shown.includes(e);
              return (
                <Link
                  key={e.slug}
                  href={href(e.slug)}
                  aria-label={`${e.name}, ${e.kind}, ${e.signalType}`}
                  tabIndex={on ? undefined : -1}
                  onMouseEnter={() => setActive(e.slug)}
                  onFocus={() => setActive(e.slug)}
                  className={cn('absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-[3px] transition-opacity duration-200', !on && 'opacity-20')}
                  style={{ left: `${(left * 100).toFixed(2)}%`, top: `${(top * 100).toFixed(2)}%` }}
                >
                  <Shape kind={e.kind} on={current.slug === e.slug} />
                  <span className="bg-tl-bg/85 px-1 text-[11px] font-semibold leading-[14px] text-tl-fg">{e.abbreviation}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-tl-muted">
            <span className="flex items-center gap-2"><Shape kind="sensor" /> {T.sensor}</span>
            <span className="flex items-center gap-2"><Shape kind="actuator" /> {T.actuator}</span>
          </div>
        </div>
        {/* Preview: keyboard and screen-reader users get the same facts from the links and the list */}
        <div className="border border-tl-line bg-tl-panel p-4 max-lg:hidden" aria-hidden>
          <div className="flex h-full flex-col gap-3">
            <h2 className="font-tech text-[21px] font-semibold leading-tight text-tl-fg">{current.name}</h2>
            <div className="flex flex-wrap gap-1.5"><Tag>{SYSTEM_LABEL[current.system]}</Tag><Tag tone="cyan">{current.signalType}</Tag></div>
            <WaveView key={current.slug} wave={current.wave} />
            <p className="text-[13.5px] leading-relaxed text-tl-muted">{current.job}</p>
            <p className="mt-auto border-t border-tl-line pt-3 text-[12.5px] leading-snug text-tl-dim">{T.hint}</p>
          </div>
        </div>
      </section>

      <section className="border border-tl-line bg-tl-panel">
        <h2 ref={list} tabIndex={-1} className="border-b border-tl-line px-4 py-3 font-tech text-[18px] font-semibold text-tl-fg outline-none">{T.list}</h2>
        {shown.length === 0 ? (
          <p className="px-4 py-6 text-[14px] text-tl-muted">{T.none}</p>
        ) : (
          <ul className="grid gap-px bg-tl-line lg:grid-cols-2">
            {shown.map((e) => {
              const code = matchedCode(e, filter.query);
              return (
                <li key={e.slug} className="bg-tl-panel lg:last:odd:col-span-2">
                  <Link href={href(e.slug)} className="group flex h-full items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-tl-raised">
                    <span className="mt-1"><Shape kind={e.kind} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-tl-fg group-hover:text-tl-cyan">{e.name}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-snug text-tl-muted">{e.job}</span>
                      <span className="mt-1.5 block text-[12.5px] text-tl-dim">
                        {e.kind === 'sensor' ? T.sensor : T.actuator}, {SYSTEM_LABEL[e.system].toLowerCase()}. {e.signalType}.
                      </span>
                      {code && <span className="mt-1 block text-[13px] text-tl-fg"><span className="tl-num mr-1.5 font-semibold text-tl-cyan">{code.code}</span>{code.title}</span>}
                    </span>
                    <ArrowRight size={15} className="mt-1.5 shrink-0 text-tl-dim transition-colors group-hover:text-tl-cyan" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="text-[12px] text-tl-dim">{S.typical}.</p>
    </div>
  );
}
