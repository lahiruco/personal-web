import { describe, expect, it } from 'vitest';
import { analyticsUrl } from '../analyticsUrl';

const site = 'https://www.lahirukumarasinghe.com';

describe('analyticsUrl', () => {
  it('removes the TorqueLab sign-in code', () => {
    expect(analyticsUrl(`${site}/torquelab/settings?code=secret`)).toBe(`${site}/torquelab/settings`);
  });
  it('removes the hash, where tokens can also appear', () => {
    expect(analyticsUrl(`${site}/torquelab#access_token=secret`)).toBe(`${site}/torquelab`);
  });
  it('keeps campaign tags and drops the rest', () => {
    expect(analyticsUrl(`${site}/?utm_source=instagram&code=secret&error=x`)).toBe(`${site}/?utm_source=instagram`);
  });
});
