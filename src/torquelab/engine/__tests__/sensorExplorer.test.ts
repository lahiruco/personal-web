import { describe, expect, it } from 'vitest';
import { SENSOR_PAGES } from '@/torquelab/data/sensors';
import { MAP_POINTS } from '@/torquelab/data/sensors/map';
import { NO_FILTER, matchedCode, matchesFilter } from '@/torquelab/data/sensors/search';
import { buildWave } from '@/torquelab/data/sensors/waves';
import { LESSONS } from '@/torquelab/data/learning/lessons';
import { PART_SPECS } from '@/torquelab/data/sensors/parts';

const find = (f: Partial<typeof NO_FILTER>) => SENSOR_PAGES.filter((e) => matchesFilter(e, { ...NO_FILTER, ...f })).map((e) => e.slug);

describe('Sensor Lab explorer', () => {
  it('finds a component by fault code, abbreviation or name', () => {
    expect(find({ query: 'P0335' })).toEqual(['crankshaft-position']);
    expect(find({ query: 'p0117' })).toEqual(['coolant-temperature']);
    expect(find({ query: 'o2' })).toEqual(['oxygen-sensor']);
    expect(find({ query: 'turbo ' })).toEqual(['vgt-turbo-actuator']);
    expect(find({ query: 'nothing' })).toEqual([]);
    expect(find({})).toHaveLength(12);
  });

  it('filters by system, type and principle together', () => {
    expect(find({ kind: 'actuator' })).toHaveLength(4);
    expect(find({ principle: 'hall' }).sort()).toEqual(['crankshaft-position', 'wheel-speed']);
    expect(find({ system: 'fuel', kind: 'sensor' })).toEqual(['rail-pressure']);
  });

  it('names the code that was searched for', () => {
    const wheel = SENSOR_PAGES.find((e) => e.slug === 'wheel-speed')!;
    expect(matchedCode(wheel, 'c00')?.code).toBe('C0035');
    expect(matchedCode(wheel, 'wheel')).toBeUndefined();
  });

  it('gives every component its own address, place on the map and signal picture', () => {
    expect(new Set(SENSOR_PAGES.map((e) => e.slug)).size).toBe(SENSOR_PAGES.length);
    expect(Object.keys(MAP_POINTS).sort()).toEqual(SENSOR_PAGES.map((e) => e.slug).sort());
    const points = Object.values(MAP_POINTS);
    // At least 44 px apart on a 360 px phone, where 420 units are about 310 px wide
    points.forEach(([x, y], i) => points.slice(i + 1).forEach(([a, b]) => expect(Math.max(Math.abs(x - a), Math.abs(y - b))).toBeGreaterThanOrEqual(44 / 0.74)));
    for (const e of SENSOR_PAGES) {
      const { points: p } = buildWave(e);
      expect(p.every((v) => v >= 0 && v <= 1), e.slug).toBe(true);
      expect(Math.max(...p) - Math.min(...p), e.slug).toBeGreaterThan(0.3);
    }
  });

  it('links only to lessons that exist', () => {
    const ids = new Set<string>(LESSONS.map((l) => l.id));
    Object.values(PART_SPECS).forEach((s) => s.lessonIds.forEach((l) => expect(ids).toContain(l)));
  });
});
