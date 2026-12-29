'use client';

import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LANG_COOKIE, LANG_COOKIE_PATH, localHref, splitPath, type Lang } from './config';
import { english, makeTranslate, translateNodes, type Pairs, type Translate } from './translate';

interface LangState {
  lang: Lang;
  words: Pairs;
  t: Translate;
}

/** With no provider above it, a component is on an English page. */
const LangContext = createContext<LangState>({ lang: 'en', words: {}, t: english });

/** Makes the page below it Sinhala, with these word lists. A nested one adds its words to those above. */
export function SinhalaProvider({ words, children }: { words: Pairs; children: React.ReactNode }) {
  const above = useContext(LangContext).words;
  const value = useMemo((): LangState => {
    const all = { ...above, ...words };
    return { lang: 'si', words: all, t: makeTranslate(all) };
  }, [above, words]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/**
 * Marks <html>, which the whole site shares, as Sinhala. The script does it
 * while the page is still arriving; the effect covers moves between pages and
 * puts English back when the reader leaves for the personal site.
 */
export function SinhalaPage() {
  useEffect(() => {
    document.documentElement.lang = 'si';
    return () => {
      document.documentElement.lang = 'en';
    };
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='si'" }} />;
}

export const useLang = (): Lang => useContext(LangContext).lang;

/** `t('English text')` for client components. */
export const useT = (): Translate => useContext(LangContext).t;

/** Components whose words belong to the sentence around them. */
const OPEN: ReadonlySet<unknown> = new Set([Link]);

/** A sentence with elements in it, for client components. */
export function T({ children }: { children: React.ReactNode }) {
  return translateNodes(children, useT(), OPEN);
}

/** The page's address without the language prefix, the same on both versions of a page. */
export function usePath(): string {
  return splitPath(usePathname() ?? '/').path;
}

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Keeps the choice for the next visit. English is the default, so only Sinhala needs a cookie. */
export function rememberLang(lang: Lang): void {
  document.cookie = `${LANG_COOKIE}=${lang}; path=${LANG_COOKIE_PATH}; samesite=lax; max-age=${lang === 'si' ? ONE_YEAR : 0}`;
}

/** Opens a page of the site in the language being read, for moves that aren't a `Link`. */
export function useGoTo(): (href: string) => void {
  const router = useRouter();
  const lang = useLang();
  return useCallback((href) => router.push(localHref(href, lang)), [router, lang]);
}

type LinkProps = Omit<React.ComponentProps<typeof NextLink>, 'href'> & { href: string };

/** next/link that stays in the reader's language. Always give it the plain address. */
export function Link({ href, ...rest }: LinkProps) {
  return <NextLink href={localHref(href, useLang())} {...rest} />;
}
