import { describe, expect, it } from 'vitest';
import { PART_IDS, PART_MODELS, startState, type PartModel } from '../sensors';
import { PART_SPECS } from '@/torquelab/data/sensors/parts';
import { namedPins } from '@/torquelab/data/sensors/partSpec';
import { CRANKSHAFT } from '@/torquelab/data/sensors/crankshaft';

const mean = (t: Float64Array) => t.reduce((a, b) => a + b, 0) / t.length;

describe('pin names', () => {
  it.each(PART_IDS)('%s: every VCC and GND name matches the voltage in the circuit', (id) => {
    const model: PartModel = PART_MODELS[id];
    const pins = namedPins(model, PART_SPECS[id]);
    expect(pins).toHaveLength(model.pins.length);
    const on = model.simulate(startState(model));
    for (const p of pins) {
      const volts = mean(on.volts[`h${p.number}`]);
      if (p.tag === 'VCC') {
        expect(p.role).toBe('supply');
        expect(Math.abs(volts - parseFloat(p.note ?? ''))).toBeLessThan(0.3);
      }
      if (p.tag === 'GND') {
        expect(p.role).toBe('ground');
        expect(Math.abs(volts)).toBeLessThan(0.1);
      }
      if (p.tag === 'Signal') expect(p.role).toBe('signal');
      expect(p.about.length).toBeGreaterThan(10);
      // Two short lines fit between the wires on a phone.
      expect(Math.max(p.tag.length, p.note?.length ?? 0)).toBeLessThanOrEqual(7);
    }
  });

  it('never calls a switched injector or motor wire VCC or GND', () => {
    expect(PART_SPECS.injector.pins.map((p) => p.tag)).toEqual(['High', 'Low']);
    for (const id of ['egr', 'vgt'] as const) expect(PART_SPECS[id].pins.slice(0, 2).map((p) => p.tag)).toEqual(['Motor', 'Motor']);
  });

  it('names the crank sensor pins for both types', () => {
    const tags = (t: 'inductive' | 'hall') => CRANKSHAFT.variants[t].pins.map((p) => [p.tag, p.role]);
    expect(tags('inductive')).toEqual([['Signal', 'signal'], ['GND', 'ground']]);
    expect(tags('hall')).toEqual([['VCC', 'supply'], ['Signal', 'signal'], ['GND', 'ground']]);
  });
});
