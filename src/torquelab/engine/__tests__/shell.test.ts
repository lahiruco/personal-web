import { describe, expect, it } from 'vitest';
import { NAV_MODULES, moduleForPath } from '@/torquelab/lib/navigation';
import { isChunkLoadError } from '@/torquelab/lib/chunkRecovery';

describe('moduleForPath', () => {
  it('finds the module for its pages and sub-pages', () => {
    expect(moduleForPath('/torquelab')?.id).toBe('dashboard');
    expect(moduleForPath('/torquelab/')?.id).toBe('dashboard');
    expect(moduleForPath('/torquelab/dyno')?.id).toBe('dyno');
    expect(moduleForPath('/torquelab/learning/common-rail')?.id).toBe('learning');
    expect(moduleForPath('/torquelab/sensors/wheel-speed')?.id).toBe('sensors');
  });

  it('numbers the modules in order, with Sensor Lab right after Diagnostics', () => {
    expect(NAV_MODULES.map((m) => m.code)).toEqual(NAV_MODULES.map((_, i) => String(i + 1).padStart(2, '0')));
    const ids = NAV_MODULES.map((m) => m.id);
    expect(ids[ids.indexOf('diagnostics') + 1]).toBe('sensors');
  });

  it('returns null for an address that is not a module', () => {
    expect(moduleForPath('/torquelab/does-not-exist')).toBeNull();
    expect(moduleForPath('/torquelab/dynomite')).toBeNull();
  });
});

describe('isChunkLoadError', () => {
  it('recognises failed chunk downloads from webpack and browsers', () => {
    const named = new Error('Loading chunk 123 failed.');
    named.name = 'ChunkLoadError';
    expect(isChunkLoadError(named)).toBe(true);
    expect(isChunkLoadError(new Error('Loading CSS chunk app-torquelab failed'))).toBe(true);
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://x/_next/a.js'))).toBe(true);
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
  });

  it('ignores ordinary errors', () => {
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isChunkLoadError('Loading chunk 1 failed')).toBe(false);
  });
});
