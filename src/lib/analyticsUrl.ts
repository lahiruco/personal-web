/**
 * The address sent to analytics: campaign tags stay, everything else after the path goes.
 * TorqueLab sign-in links carry a one-time `?code=`, which must not leave the browser.
 */
export function analyticsUrl(raw: string): string {
  const url = new URL(raw);
  for (const key of [...url.searchParams.keys()]) {
    if (!key.startsWith('utm_')) url.searchParams.delete(key);
  }
  url.hash = '';
  return url.toString();
}
