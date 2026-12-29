'use client';

import { rememberLang, useLang, usePath } from './client';
import { LANG_NAME, localHref, type Lang } from './config';
import './switch.css';

const LANGS: readonly Lang[] = ['en', 'si'];

/** The other language's name as a reader of this page would say it, after the name itself. */
const LABEL: Record<Lang, Record<Lang, string>> = {
  en: { en: 'English', si: 'සිංහල (Sinhala)' },
  si: { en: 'English (ඉංග්‍රීසි)', si: 'සිංහල' },
};

/**
 * English / සිංහල, in TorqueLab's top bar. Two plain links to the same page in each language, so it
 * works from the keyboard and without JavaScript. Where the bar is short of
 * room only the other language is shown (switch.css).
 */
export function LanguageSwitch() {
  const lang = useLang();
  const path = usePath();

  const choose = (e: React.MouseEvent<HTMLAnchorElement>, to: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    rememberLang(to);
    // Replaces the entry, so Back leaves the page instead of undoing the language.
    if (to !== lang) window.location.replace(localHref(path, to) + window.location.search + window.location.hash);
  };

  return (
    <div role="group" aria-label="Language / භාෂාව" className="langswitch">
      {LANGS.map((l) => (
        <a
          key={l}
          href={localHref(path, l)}
          hrefLang={l}
          lang={l}
          aria-label={LABEL[lang][l]}
          aria-current={l === lang ? 'true' : undefined}
          onClick={(e) => choose(e, l)}
          className="langswitch__item"
        >
          <span>{LANG_NAME[l]}</span>
        </a>
      ))}
    </div>
  );
}
