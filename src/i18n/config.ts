/**
 * Languages and addresses. Only TorqueLab has a Sinhala version: English keeps
 * the plain addresses (`/torquelab/dyno`) and Sinhala lives under
 * `/torquelab/si` (`/torquelab/si/dyno`). Code always works with the plain
 * address and adds the prefix at the last moment, so nothing else needs to know
 * which language is on.
 */
export type Lang = 'en' | 'si';

const LAB = '/torquelab';
export const SI_BASE = `${LAB}/si`;

/** Remembers the visitor's choice. next.config.mjs reads it to send Sinhala readers to `/torquelab/si/...`. */
export const LANG_COOKIE = 'torquelab-lang';
export const LANG_COOKIE_PATH = LAB;

/** Each language in its own words. */
export const LANG_NAME: Record<Lang, string> = { en: 'English', si: 'සිංහල' };

/** Open Graph locale codes. */
export const OG_LOCALE: Record<Lang, string> = { en: 'en_US', si: 'si_LK' };

const isIn = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** "/torquelab/si/dyno" → { lang: 'si', path: '/torquelab/dyno' } */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  return isIn(pathname, SI_BASE) ? { lang: 'si', path: LAB + pathname.slice(SI_BASE.length) } : { lang: 'en', path: pathname };
}

/** The address of a TorqueLab page in one language. The rest of the site, other sites, mail links and #anchors come back unchanged. */
export function localHref(href: string, lang: Lang): string {
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  if (!isIn(path, LAB)) return href;
  const plain = splitPath(path).path;
  return (lang === 'si' ? SI_BASE + plain.slice(LAB.length) : plain) + rest;
}
