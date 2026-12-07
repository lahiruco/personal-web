'use client';

import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { lessonStatus } from '@/torquelab/engine/learning';
import { getLesson, lessonHref } from '@/torquelab/data/learning/lessons';
import { useLearningProgress } from '@/torquelab/hooks/useLearningProgress';
import { Panel, Tag } from '@/torquelab/components/ui';
import { STATUS_TAG } from './status';

export interface RelatedLink {
  label: string;
  href: string;
  text: string;
}

/** "Learn more" panel: the lessons behind a module, plus related modules. */
export function RelatedLessons({ lessonIds, links = [], note }: { lessonIds: string[]; links?: RelatedLink[]; note?: string }) {
  const lp = useLearningProgress();
  const lessons = lessonIds.map(getLesson).filter((l) => l !== undefined);
  return (
    <Panel title="Learn more" code="EDU">
      {note && <p className="mb-3 text-[12.5px] text-tl-muted">{note}</p>}
      <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-3">
        {lessons.map((l) => {
          const st = lessonStatus(lp.progress, l.id);
          return (
            <li key={l.id}>
              <Link href={lessonHref(l.id)} className="group flex h-full items-start gap-3 border border-tl-line px-3 py-2.5 hover:border-tl-cyan/60 hover:bg-tl-hover">
                <GraduationCap size={15} className="mt-0.5 shrink-0 text-tl-cyan" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 text-[12.5px] font-semibold text-tl-fg group-hover:text-tl-cyan">
                      Lesson {l.number} · {l.title}
                    </span>
                    {lp.hydrated && st !== 'notStarted' && <Tag tone={STATUS_TAG[st].tone}>{STATUS_TAG[st].label}</Tag>}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-tl-muted">{l.minutes} min · interactive figure and quiz</span>
                </span>
              </Link>
            </li>
          );
        })}
        {links.map((k) => (
          <li key={k.href}>
            <Link href={k.href} className="group flex h-full items-start gap-3 border border-tl-line px-3 py-2.5 hover:border-tl-cyan/60 hover:bg-tl-hover">
              <ArrowRight size={15} className="mt-0.5 shrink-0 text-tl-steel" />
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-semibold text-tl-fg group-hover:text-tl-cyan">{k.label}</span>
                <span className="mt-0.5 block text-[11.5px] text-tl-muted">{k.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
