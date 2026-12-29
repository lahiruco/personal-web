import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';

/**
 * How the text is held.
 *
 * English stays where it has always been: in the components, the data files and
 * the calculation code. Where it reaches the screen it goes through `t('...')`,
 * or `<T>...</T>` when it has elements inside. On an English page both give it
 * back untouched. On a Sinhala page they look it up in the page's word lists
 * (src/i18n/si); a sentence that isn't there simply shows in English, and the
 * words test names it.
 *
 * Sentences with values in them are listed with numbered gaps:
 *   `Lesson ${n} of ${total}`                 → 'Lesson {1} of {2}'
 *   <T>Peak <strong>{x}</strong> kW</T>       → 'Peak <1>{1}</1> kW'
 * The Sinhala may put the gaps and tags in any order.
 */
export type Pairs = Readonly<Record<string, string>>;

/** Gives back what it is given, in the page's language. Anything that isn't text comes back as it is. */
export type Translate = <V extends ReactNode>(value: V) => V extends string ? string : V;

export const english: Translate = (value) => value as never;

interface Template {
  start: string;
  end: string;
  pattern: RegExp;
  si: string;
  /** Letters outside the gaps: where two templates fit, the more exact one wins. */
  exactness: number;
}

const GAP = /\{(\d+)\}/;
/** What may fill a gap: up to one sentence, so a gap can't swallow the next one. The dot in "e.g. a downshift" ends none. */
const VALUE = '((?:(?![.!?]\\s(?![a-z]))[\\s\\S])*?[.!?]?)';
const HAS_WORD = /[A-Za-z]{2}/;
const CACHE_LIMIT = 4000;
/** Sentences that may belong together in one entry of a list. */
const LONGEST_RUN = 5;

function template(en: string, si: string): Template {
  const parts = en.split(GAP);
  const literal = parts.filter((_, i) => i % 2 === 0);
  const pattern = new RegExp(`^${literal.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(VALUE)}$`);
  return { start: literal[0], end: literal[literal.length - 1], pattern, si, exactness: literal.join('').length };
}

export function makeTranslate(words: Pairs): Translate {
  const templates = Object.entries(words)
    .filter(([en]) => GAP.test(en))
    .map(([en, si]) => template(en, si))
    .sort((a, b) => b.exactness - a.exactness);
  const known = new Map<string, string>();

  /** The whole text, as it is in the list or with its gaps filled. */
  const match = (text: string): string | undefined => {
    if (Object.hasOwn(words, text)) return words[text];
    for (const { start, end, pattern, si } of templates) {
      if (!text.startsWith(start) || !text.endsWith(end)) continue;
      const found = pattern.exec(text);
      if (found) return si.replace(/\{(\d+)\}/g, (_, n: string) => one(found[Number(n)]));
    }
    return undefined;
  };

  const lookUp = (text: string): string | undefined => {
    const whole = match(text);
    if (whole !== undefined) return whole;
    // Several sentences put together by the calculation code: the longest run
    // that is in the list, then on from there.
    const sentences = text.split(/(?<=[.!?]) (?![a-z])/);
    if (sentences.length < 2) return undefined;
    const done: string[] = [];
    let found = false;
    for (let i = 0; i < sentences.length; ) {
      let size = Math.min(LONGEST_RUN, sentences.length - i);
      let run: string | undefined;
      while (size > 0 && (run = match(sentences.slice(i, i + size).join(' '))) === undefined) size--;
      found ||= run !== undefined;
      done.push(run ?? sentences[i]);
      i += Math.max(size, 1);
    }
    return found ? done.join(' ') : undefined;
  };

  const one = (text: string): string => {
    if (!HAS_WORD.test(text)) return text;
    const hit = known.get(text);
    if (hit !== undefined) return hit;
    // Spaces and joining dots around the words stay as they are.
    const [, before, middle, after] = /^([\s·,]*)([\s\S]*?)([\s·,]*)$/.exec(text)!;
    const result = lookUp(text) ?? before + (lookUp(middle.replace(/\s+/g, ' ')) ?? middle) + after;
    // Live readings make new sentences all the time: start again rather than grow without end.
    if (known.size >= CACHE_LIMIT) known.clear();
    known.set(text, result);
    return result;
  };

  return (value) => (typeof value === 'string' ? one(value) : value) as never;
}

type Inline = ReactElement<{ children?: ReactNode }>;

/**
 * Translates a sentence that has elements in it. HTML elements, and the
 * components in `open`, are tags around their own words: <1>...</1>. Any other
 * component is a single mark, <1/>, that the Sinhala can move but not look into.
 */
export function translateNodes(children: ReactNode, t: Translate, open: ReadonlySet<unknown>): ReactNode {
  const elements: Inline[] = [];
  const write = (nodes: ReactNode): string =>
    Children.toArray(nodes)
      .map((node) => {
        if (!isValidElement<{ children?: ReactNode }>(node)) return String(node);
        const n = elements.push(node);
        return (typeof node.type === 'string' || open.has(node.type)) && node.props.children !== undefined ? `<${n}>${write(node.props.children)}</${n}>` : `<${n}/>`;
      })
      .join('');

  const source = write(children);
  const result = t(source);
  if (result === source) return children;

  const read = (text: string): ReactNode[] => {
    const nodes: ReactNode[] = [];
    let rest = text;
    for (let tag = /<(\d+)(?:\/>|>([\s\S]*?)<\/\1>)/.exec(rest); tag; tag = /<(\d+)(?:\/>|>([\s\S]*?)<\/\1>)/.exec(rest)) {
      const element = elements[Number(tag[1]) - 1];
      if (tag.index) nodes.push(rest.slice(0, tag.index));
      nodes.push(tag[2] === undefined ? cloneElement(element, { key: tag[1] }) : cloneElement(element, { key: tag[1] }, ...read(tag[2])));
      rest = rest.slice(tag.index + tag[0].length);
    }
    if (rest) nodes.push(rest);
    return nodes;
  };
  return read(result);
}
