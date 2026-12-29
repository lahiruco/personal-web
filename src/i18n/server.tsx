import { cache } from 'react';
import { Link, SinhalaProvider } from './client';
import { english, makeTranslate, translateNodes, type Pairs, type Translate } from './translate';

/** For server components only. Client components use `useT` and `T` from ./client. */

/** One per page being rendered. */
const page = cache((): { t: Translate } => ({ t: english }));

/** Makes the server components of this page Sinhala. Call it first thing in the page. */
export function readInSinhala(words: Pairs): void {
  page().t = makeTranslate(words);
}

/** `t('English text')` for server components. */
export const getT = (): Translate => page().t;

const OPEN: ReadonlySet<unknown> = new Set([Link]);

/** A sentence with elements in it, for server components. */
export function T({ children }: { children: React.ReactNode }) {
  return translateNodes(children, getT(), OPEN);
}

/** Gives the client components inside it their Sinhala words. The lists stay out of the English pages. */
export function SinhalaText({ words, children }: { words: readonly Pairs[]; children: React.ReactNode }) {
  return <SinhalaProvider words={shorten(Object.assign({}, ...words))}>{children}</SinhalaProvider>;
}

/** Words that are the same in both languages needn't be sent. */
const shorten = (words: Pairs): Pairs => Object.fromEntries(Object.entries(words).filter(([en, si]) => en !== si));
