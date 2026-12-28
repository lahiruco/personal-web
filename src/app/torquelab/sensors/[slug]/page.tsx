import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import '@/torquelab/styles/sensors.css';
import { tlMetadata } from '@/torquelab/lib/seo';
import { TL_BASE } from '@/torquelab/lib/navigation';
import { SENSOR_PAGES, getSensor } from '@/torquelab/data/sensors';
import { S } from '@/torquelab/data/sensors/strings';

type Params = Promise<{ slug: string }>;

/** Each bench loads only where it is used. The text is still rendered on the server. */
const CrankshaftLab = dynamic(() => import('@/torquelab/components/sensors/CrankshaftLab').then((m) => m.CrankshaftLab));
const PartPage = dynamic(() => import('@/torquelab/components/sensors/parts/labs').then((m) => m.PartPage));

export function generateStaticParams() {
  return SENSOR_PAGES.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const sensor = getSensor((await params).slug);
  if (!sensor) return { title: 'Sensor Lab' };
  return tlMetadata({ path: `sensors/${sensor.slug}`, title: `${sensor.name} · Sensor Lab`, description: sensor.description });
}

export default async function Page({ params }: { params: Params }) {
  const sensor = getSensor((await params).slug);
  if (!sensor) notFound();
  const at = SENSOR_PAGES.indexOf(sensor);
  const around = [
    { label: S.explorer.previous, to: SENSOR_PAGES[at - 1], Icon: ArrowLeft, end: false },
    { label: S.explorer.next, to: SENSOR_PAGES[at + 1], Icon: ArrowRight, end: true },
  ];
  return (
    <>
      <Link href={`${TL_BASE}/sensors`} className="-mt-2 mb-2 inline-flex min-h-[44px] items-center gap-2 text-[13px] text-tl-muted transition-colors hover:text-tl-cyan">
        <ArrowLeft size={14} aria-hidden /> {S.explorer.back}
      </Link>
      {sensor.part ? <PartPage key={sensor.part} id={sensor.part} /> : <CrankshaftLab />}
      <nav aria-label="More components" className="mt-6 grid gap-3 sm:grid-cols-2">
        {around.map(({ label, to, Icon, end }) =>
          to ? (
            <Link key={label} href={`${TL_BASE}/sensors/${to.slug}`} className={`group flex items-center gap-3 border border-tl-line px-4 py-3 transition-colors hover:border-tl-cyan/60 hover:bg-tl-raised ${end ? 'flex-row-reverse text-right sm:col-start-2' : ''}`}>
              <Icon size={15} className="shrink-0 text-tl-dim group-hover:text-tl-cyan" aria-hidden />
              <span className="flex-1">
                <span className="block text-[12px] text-tl-muted">{label}</span>
                <span className="block text-[14px] font-semibold text-tl-fg">{to.name}</span>
              </span>
            </Link>
          ) : null,
        )}
      </nav>
    </>
  );
}
