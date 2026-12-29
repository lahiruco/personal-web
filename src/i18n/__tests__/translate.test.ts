import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { english, makeTranslate, translateNodes } from '../translate';

const t = makeTranslate({
  Open: 'අරින්න',
  Boost: 'Boost එක',
  'Limited by {1}': 'සීමා කරන්නේ {1}',
  'Lesson {1} of {2}': 'පාඩම් {2}න් {1}',
  '{1} So it stops.': '{1} ඒ නිසා නවතිනවා.',
  '{1} at {2} rpm.': '{2} rpm දී {1}.',
  'It is hot.': 'ඒක රත්.',
  'Peak <1>{1}</1> kW': 'උපරිමය kW <1>{1}</1>',
  '<1>Stop</1> then <2/>': '<2/> ඊට පස්සේ <1>නවත්තන්න</1>',
});

describe('t()', () => {
  it('translates a whole text, and shows English when there is no Sinhala for it', () => {
    expect(t('Open')).toBe('අරින්න');
    expect(t('Not in the list')).toBe('Not in the list');
    expect(english('Open')).toBe('Open');
  });

  it('puts values into the gaps, in any order, and translates words among them', () => {
    expect(t('Lesson 2 of 6')).toBe('පාඩම් 6න් 2');
    expect(t('Limited by Boost')).toBe('සීමා කරන්නේ Boost එක');
    expect(t('Boost at 2,000 rpm.')).toBe('2,000 rpm දී Boost එක.');
  });

  it('takes sentences that the calculation code joined one by one', () => {
    expect(t('Boost at 1.5 rpm. It is hot. Unknown one.')).toBe('1.5 rpm දී Boost එක. ඒක රත්. Unknown one.');
  });

  it('finds a pair of sentences that belong together among others', () => {
    expect(t('It is hot. Open at 9 rpm. So it stops. It is hot.')).toBe('ඒක රත්. 9 rpm දී අරින්න. ඒ නිසා නවතිනවා. ඒක රත්.');
    expect(t('Limited by a part, e.g. a valve')).toBe('සීමා කරන්නේ a part, e.g. a valve');
  });

  it('keeps spaces and joining dots, and gives back anything that is not text', () => {
    expect(t(' · Open ')).toBe(' · අරින්න ');
    expect(t(12)).toBe(12);
    expect(t(null)).toBe(null);
    expect(t('250 °C')).toBe('250 °C');
  });
});

describe('<T>', () => {
  const Mark = () => h('i', null, 'x');
  const html = (...children: React.ReactNode[]) => renderToStaticMarkup(h('p', null, translateNodes(children, t, new Set())));

  it('moves elements and components to where the Sinhala needs them', () => {
    expect(html('Peak ', h('b', { className: 'n' }, 90), ' kW')).toBe('<p>උපරිමය kW <b class="n">90</b></p>');
    expect(html(h('b', null, 'Stop'), ' then ', h(Mark))).toBe('<p><i>x</i> ඊට පස්සේ <b>නවත්තන්න</b></p>');
  });

  it('leaves a sentence it does not know as it is', () => {
    expect(html('Other ', h('b', null, 'words'))).toBe('<p>Other <b>words</b></p>');
  });
});
