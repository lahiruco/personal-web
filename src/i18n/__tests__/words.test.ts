import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIGURE_TITLE, LEARNING_DISCLAIMER, LESSONS } from '@/torquelab/data/learning/lessons';
import { KEEP_ENGLISH } from '../glossary';
import { SI_CLUTCH, SI_COMMON, SI_LESSONS, SI_LESSON_NAMES, SI_PAGES } from '../si';
import { siSingleWords } from '../si/single-words';
import type { Pairs } from '../translate';
import { hasWords, textIn, type Found } from './extract';
import { SRC, filesOf } from './pages';

/**
 * Not for translation, or not reachable by a reader:
 * - the Sensor Lab, which is still in English
 * - lessons.ts: checked lesson by lesson below
 * - the logo, the share picture and the CSV file made for spreadsheets
 */
const LEFT_OUT = /^i18n\/|\/sensors\/|data\/learning\/lessons\.ts$|shell\/Logo|opengraph-image|dynoCsv/;
/** The Dashboard only counts these. */
const ONLY_COUNTED = /(?:data|engine)\/diagnostics\//;

const cache = new Map<string, Found[]>();
const textOf = (file: string): Found[] => {
  const known = cache.get(file) ?? textIn(file, readFileSync(path.join(SRC, file), 'utf8'));
  cache.set(file, known);
  return known;
};

const ROUTES = Object.entries(SI_PAGES).map(([route, lists]) => {
  const files = filesOf(path.join('app/torquelab', route, 'page.tsx')).filter((f) => !LEFT_OUT.test(f) && !(route === '' && ONLY_COUNTED.test(f)));
  const words: Pairs = Object.assign({}, SI_COMMON, ...lists, route === 'learning/clutch-theory' ? SI_CLUTCH : {});
  return { route: route || 'dashboard', files, words };
});
const FRAME = ['torquelab/components/shell/AppShell.tsx', 'app/torquelab/not-found.tsx', 'app/torquelab/error.tsx', 'app/torquelab/projects/[projectId]/page.tsx'].flatMap((f) => (f.endsWith('page.tsx') ? [f] : filesOf(f))).filter((f) => !LEFT_OUT.test(f));
const PAGES = [{ route: 'frame', files: FRAME, words: SI_COMMON }, ...ROUTES];

const LISTS: readonly Pairs[] = [...new Set<Pairs>([SI_COMMON, SI_LESSON_NAMES, SI_CLUTCH, ...Object.values(SI_LESSONS), ...Object.values(SI_PAGES).flat()])];
const ALL = LISTS.flatMap((list) => Object.entries(list).map(([en, si]) => ({ en, si })));
/** The same in both languages, so it doesn't matter which list has it. */
const SAME = new Set(ALL.filter((p) => p.en === p.si).map((p) => p.en));

const lessonText = (l: (typeof LESSONS)[number]): string[] =>
  [
    ...l.objectives,
    ...l.sections.flatMap((s) => [s.heading, ...s.body, ...(s.advanced ?? []), s.keyPoint ?? '']),
    ...l.quiz.flatMap((q) => [q.prompt, ...q.options, q.explain]),
    ...l.tryIt.flatMap((x) => [x.label, x.text]),
  ].filter(hasWords);

describe('Sinhala words', () => {
  it.each(PAGES)('has all the text of $route', ({ files, words }) => {
    expect(files.length).toBeGreaterThan(0);
    const missing = files.flatMap((f) => textOf(f).filter((t) => !t.bare && !Object.hasOwn(words, t.text) && !SAME.has(t.text)).map((t) => `${f}:${t.line} ${t.text}`));
    expect([...new Set(missing)]).toEqual([]);
  });

  it.each(LESSONS)('has all the text of lesson $number', (l) => {
    const words = { ...SI_COMMON, ...SI_LESSON_NAMES, ...SI_LESSONS[l.number] };
    expect([l.title, l.summary, ...lessonText(l)].filter((t) => !Object.hasOwn(words, t) && !SAME.has(t))).toEqual([]);
  });

  it('has the figure titles and the note under every lesson', () => {
    const words = { ...SI_COMMON, ...SI_PAGES['learning/[lessonId]'][0] };
    expect([...Object.values(FIGURE_TITLE), LEARNING_DISCLAIMER].filter((t) => !Object.hasOwn(words, t))).toEqual([]);
  });

  it('puts no English straight into a page: text goes through t() or <T>', () => {
    const files = [...new Set(PAGES.flatMap((p) => p.files))];
    expect(files.flatMap((f) => textOf(f).filter((t) => t.bare).map((t) => `${f}:${t.line} ${t.text}`))).toEqual([]);
  });

  it('has no leftovers: every pair still matches a sentence on the site', () => {
    const used = new Set([...PAGES.flatMap((p) => p.files).flatMap((f) => textOf(f).map((t) => t.text)), ...LESSONS.flatMap((l) => [l.title, l.summary, ...lessonText(l)]), ...Object.values(FIGURE_TITLE), LEARNING_DISCLAIMER]);
    expect([...new Set(ALL.map((p) => p.en))].filter((en) => !used.has(en) && !Object.hasOwn(siSingleWords, en))).toEqual([]);
  });

  const sorted = (s: string, re: RegExp) => String((s.match(re) ?? []).sort());

  it('keeps every gap and tag', () => {
    const marks = /\{\d+\}|<\/?\d+\/?>/g;
    expect(ALL.filter((p) => sorted(p.en, marks) !== sorted(p.si, marks))).toEqual([]);
  });

  it('keeps every number exactly', () => {
    const numbers = (s: string) => sorted(s.replace(/\{\d+\}|<\/?\d+\/?>/g, ' '), /\d+(?:[.,:]\d+)*/g);
    expect(ALL.filter((p) => numbers(p.en) !== numbers(p.si))).toEqual([]);
  });

  it('keeps bold terms bold', () => {
    const bold = (s: string) => s.split('**').length;
    expect(ALL.filter((p) => bold(p.en) !== bold(p.si))).toEqual([]);
  });

  it('keeps technical terms in English, or uses the agreed Sinhala word', () => {
    const has = (s: string, term: string) => new RegExp(`(?<![a-z])${term.replace(/[/+-]/g, '\\$&')}(?:s|es)?(?![a-z])`, 'i').test(s);
    const lost = ALL.flatMap((p) => KEEP_ENGLISH.filter(({ term, or = [] }) => has(p.en, term) && !has(p.si, term) && !or.some((w) => p.si.includes(w))).map(({ term }) => `${term}: ${p.en} → ${p.si}`));
    expect(lost).toEqual([]);
    const respelled = ALL.flatMap((p) => KEEP_ENGLISH.flatMap(({ term, avoid = [] }) => avoid.filter((a) => has(p.en, term) && p.si.includes(a)).map((a) => `${a}: ${p.si}`)));
    expect(respelled).toEqual([]);
  });

  it('joins letters properly: ක්‍ර and ද්‍ය need the invisible joiner', () => {
    expect(ALL.filter((p) => /[\u0D9A-\u0DC6]\u0DCA[\u0DBB\u0DBA]/.test(p.si)).map((p) => p.si)).toEqual([]);
  });
});
