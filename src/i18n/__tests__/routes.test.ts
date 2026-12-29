import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config.mjs';
import { LANG_COOKIE, SI_BASE, localHref, splitPath } from '../config';
import { alternates, hasSinhala } from '../routes';

const SRC = path.resolve(__dirname, '../..');
const files = (dir: string, name: RegExp) =>
  readdirSync(path.join(SRC, dir), { recursive: true, encoding: 'utf8' }).filter((f) => name.test(path.basename(f))).sort();

describe('addresses', () => {
  it('adds and removes the /si part of TorqueLab addresses', () => {
    expect(localHref('/torquelab', 'si')).toBe('/torquelab/si');
    expect(localHref('/torquelab/dyno', 'si')).toBe('/torquelab/si/dyno');
    expect(localHref('/torquelab/si/dyno', 'si')).toBe('/torquelab/si/dyno');
    expect(localHref('/torquelab/si/dyno', 'en')).toBe('/torquelab/dyno');
    expect(localHref('/torquelab/dyno?calibration=a%2Fb#run', 'si')).toBe('/torquelab/si/dyno?calibration=a%2Fb#run');
    expect(splitPath('/torquelab/si')).toEqual({ lang: 'si', path: '/torquelab' });
    expect(splitPath('/torquelab/simulator')).toEqual({ lang: 'en', path: '/torquelab/simulator' });
  });

  it('leaves the personal site and other addresses alone', () => {
    for (const href of ['/', '/about', '/torquelabs', '/obdcam', '#quiz', 'https://example.com/a', 'mailto:a@b.c', '//cdn.example.com'])
      expect(localHref(href, 'si')).toBe(href);
  });

  it('names both languages of a finished page, and points an untranslated one at the English page', () => {
    const lesson = '/torquelab/learning/ecu-architecture';
    const si = '/torquelab/si/learning/ecu-architecture';
    expect(alternates(lesson, 'si')).toEqual({ canonical: si, languages: { en: lesson, si, 'x-default': lesson } });
    expect(alternates('/torquelab/sensors', 'si')).toEqual({ canonical: '/torquelab/sensors' });
    expect(['/', '/about', '/torquelabs', '/torquelab/sensors/ckp'].filter(hasSinhala)).toEqual([]);
  });

  it('has a Sinhala page for every English one', () => {
    expect(files('app/(sinhala)/torquelab/si', /^page\.tsx$/)).toEqual(files('app/torquelab', /^page\.tsx$/));
  });

  it('sends returning Sinhala readers on by the cookie the switch sets', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    expect(redirects.length).toBeGreaterThan(0);
    for (const r of redirects) {
      expect(r.has).toEqual([{ type: 'cookie', key: LANG_COOKIE, value: 'si' }]);
      expect(r.source.startsWith('/torquelab')).toBe(true);
      expect(r.destination.startsWith(SI_BASE)).toBe(true);
    }
  });

  it('keeps the reader in their language: TorqueLab links and moves through @/i18n/client', () => {
    // The Sensor Lab is translated last, on its own branch.
    const own = files('.', /\.tsx?$/).filter((f) => /(?:^|\/)torquelab\//.test(f) && !/(?:^|\/)sensors\//.test(f));
    expect(own.filter((f) => /from 'next\/link'|\buse(?:Router|Pathname)\b/.test(readFileSync(path.join(SRC, f), 'utf8')))).toEqual([]);
  });

  it('keeps the Sinhala lists out of the browser: no client component imports them', () => {
    const client = files('.', /\.tsx?$/).filter((f) => /^['"]use client['"]/.test(readFileSync(path.join(SRC, f), 'utf8')));
    expect(client.filter((f) => /from ['"](?:@\/i18n|\.\.?)\/(?:server|si)/.test(readFileSync(path.join(SRC, f), 'utf8')))).toEqual([]);
  });
});
