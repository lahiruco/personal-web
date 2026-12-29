import type { Metadata } from 'next';
import { localHref, type Lang } from './config';

/** Still in English in both languages. */
const NOT_YET = /^\/torquelab\/sensors(?:\/|$)/;

/**
 * Whether a page's Sinhala is finished. Only these pages are announced to
 * search engines (hreflang links and the sitemap); the others point back to
 * the English page.
 */
export const hasSinhala = (path: string): boolean => /^\/torquelab(?:\/|$)/.test(path) && !NOT_YET.test(path);

/** Canonical address and language versions of a page. `path` is the plain English address. */
export function alternates(path: string, lang: Lang): NonNullable<Metadata['alternates']> {
  if (!hasSinhala(path)) return { canonical: path };
  return { canonical: localHref(path, lang), languages: { en: path, si: localHref(path, 'si'), 'x-default': path } };
}
