/**
 * Finds the text in the source files, in the same form as it is looked up:
 * 'Lesson {1} of {2}', 'Peak <1>{1}</1> kW'. Used by the words test.
 */
import ts from 'typescript';

export interface Found {
  text: string;
  line: number;
  /** Written straight into the page without `t` or `<T>`: it would stay English. */
  bare?: true;
}

const UNITS = new Set(
  'rpm kW Nm N·m hp PS bar kPa MPa Pa psi hPa mg mm cm ms km kmh km/h Hz kHz deg °C °F °CA CA mV mA kg kg·m² cc ml min Ω kΩ mbar inHg lb·ft lb ft st str stroke m² mm² cm² MJ kJ kN rad rad/s N/m N/mm N/mm² kg/h g/s mg/st mg/str bar/s rpm/s AFR lb·ft/s °BTDC BTDC ATDC TDC BDC'.split(' '),
);
const word = /[A-Za-z][A-Za-z/·²°-]*[A-Za-z²]/g;
/** Has a word a reader would read, not only numbers, units and symbols. */
export const hasWords = (s: string): boolean => (s.replace(/<\/?\d+\/?>|\{\d+\}/g, ' ').match(word) ?? []).some((w) => !UNITS.has(w));

/** The form used in the word lists: single spaces, and no joining dots or commas at the ends. */
export const tidy = (s: string): string => s.replace(/\s+/g, ' ').replace(/^[\s·,]+|[\s·,]+$/g, '');

const ENTITIES: Readonly<Record<string, string>> = { apos: "'", quot: '"', amp: '&', lt: '<', gt: '>', nbsp: '\u00a0', times: '×', middot: '·', ndash: '–', mdash: '—', deg: '°', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', minus: '−', hellip: '…' };

/** What React shows for the text between tags. */
export function jsxText(raw: string): string {
  const lines = raw.split(/\r?\n/).map((l) => l.replace(/\t/g, ' '));
  return lines
    .map((l, i) => (i > 0 ? l.replace(/^ +/, '') : l))
    .map((l, i) => (i < lines.length - 1 ? l.replace(/ +$/, '') : l))
    .filter((l) => l !== '')
    .join(' ')
    .replace(/&(\w+);/g, (whole, name: string) => ENTITIES[name] ?? whole);
}

const isOpen = (tag: string): boolean => /^[a-z]/.test(tag) || tag === 'Link';
const unwrap = (e: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) ? unwrap(e.expression) : e);
const isPlus = (e: ts.Node): e is ts.BinaryExpression => ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken;
const isText = (e: ts.Node): e is ts.StringLiteralLike => ts.isStringLiteralLike(e);
const ENDINGS = new Set(['', 's', 'es', 'y', 'ies', ' is', 's are', 'is', 'are', 'isn’t', 'aren’t', 'has', 'have', ' has', 's have', 'it', 'them', 'this', 'these', 'was', 'were', ' was', 's were', ' needs', 's need', 'needs', 'need', 'a', 'an']);
/** `n === 1 ? '' : 's'`: a plural ending. It is written out, once with and once without. */
const endings = (e: ts.Expression): [string, string] | null => {
  const c = unwrap(e);
  if (!ts.isConditionalExpression(c) || !isText(c.whenTrue) || !isText(c.whenFalse)) return null;
  const pair: [string, string] = [c.whenTrue.text, c.whenFalse.text];
  return pair.every((x) => ENDINGS.has(x)) ? pair : null;
};

/** A sentence: pieces of text, with null for a value. */
type Form = (string | null)[];
/** Which of the two endings each count in the sentence takes: 1 run, 2 runs. */
type Choice = ReadonlyMap<string, 0 | 1>;

function formOf(e: ts.Expression, choice: Choice): Form {
  const x = unwrap(e);
  if (isText(x)) return [x.text];
  if (ts.isTemplateExpression(x)) return [x.head.text, ...x.templateSpans.flatMap((s) => [...formOf(s.expression, choice), s.literal.text])];
  if (isPlus(x) && hasLiteral(x)) return [...formOf(x.left, choice), ...formOf(x.right, choice)];
  const pair = endings(x);
  return [pair ? pair[choice.get(countOf(x)) ?? 0] : null];
}
const countOf = (e: ts.Expression): string => (unwrap(e) as ts.ConditionalExpression).condition.getText();

/** Writes a sentence out in every combination of its endings. */
function everyForm(node: ts.Node, write: (choice: Choice) => Form): string[] {
  const counts = new Set<string>();
  const look = (n: ts.Node): void => {
    if (ts.isConditionalExpression(n) && endings(n)) counts.add(countOf(n));
    ts.forEachChild(n, look);
  };
  look(node);
  const choices = [...counts].reduce<Map<string, 0 | 1>[]>((all, c) => all.flatMap((m) => [new Map(m).set(c, 0), new Map(m).set(c, 1)]), [new Map()]);
  const texts = choices.map((c) => {
    let n = 0;
    return tidy(write(c).map((p) => p ?? `{${++n}}`).join(''));
  });
  return [...new Set(texts)];
}
const hasLiteral = (e: ts.Expression): boolean => {
  const x = unwrap(e);
  return isText(x) || ts.isTemplateExpression(x) || (isPlus(x) && (hasLiteral(x.left) || hasLiteral(x.right)));
};

const tagOf = (n: ts.JsxChild): string | null => (ts.isJsxElement(n) ? n.openingElement.tagName.getText() : ts.isJsxSelfClosingElement(n) ? n.tagName.getText() : null);

function formOfChildren(children: readonly ts.JsxChild[], choice: Choice, count = { n: 0 }): Form {
  return children.flatMap((c): Form => {
    if (ts.isJsxText(c)) return [jsxText(c.text)];
    if (ts.isJsxExpression(c)) return c.expression ? formOf(c.expression, choice) : [];
    if (ts.isJsxFragment(c)) return formOfChildren(c.children, choice, count);
    const n = ++count.n;
    return ts.isJsxElement(c) && isOpen(tagOf(c)!) ? [`<${n}>`, ...formOfChildren(c.children, choice, count), `</${n}>`] : [`<${n}/>`];
  });
}

/** Attributes and calls that never hold words for the reader. */
const CODE_ATTRS = /^(?:className|bodyClassName|id|href|d|viewBox|fill|stroke\w*|code|tone|variant|size|type|role|key|htmlFor|transform|textAnchor|dominantBaseline|preserveAspectRatio|style|lang|hrefLang|name|target|rel|width|height|x|y|points|markerEnd|markerStart|letter|mode|align|autoComplete|inputMode|side|kind|clipPath|filter|cx|cy|r|offset|stopColor|fontSize|fontWeight|tex|src|align\w*|data-\w+|aria-(?:live|hidden|current|controls|labelledby|describedby|orientation|haspopup))$/;
const CODE_CALLS = /^(?:cn|clsx|require|Error|querySelector\w*|getElementById|addEventListener|removeEventListener|getContext|setAttribute|matchMedia|getItem|setItem|removeItem|includes|startsWith|endsWith|indexOf|split|join|replace|createElement|URLSearchParams|useGoTo|goTo|from|tex\w*|sig|usePersistentState|M)$/;
/** An address, a colour, a CSS class list, a formula or a name used by the code. */
const looksLikeCode = (s: string): boolean =>
  /^[a-z][\w:.-]*$/.test(s) || /^[^\sA-Z]*[-/,_][^\sA-Z]*$/.test(s) || /^[/#@.]/.test(s) || /\\[a-z]/.test(s) || /^[A-Z_0-9]+$/.test(s) || /^(?:https?:|var\(|rgba?\(|url\(|translate\(|rotate\(|system-ui)|^(?:\{1\}|[\d.]+)(?:px|em)$/.test(s) || /(?:^|\s)-?(?:[a-z]+:)*(?:[a-z]+-)+(?:\[|\d|tl-|cl-|center|between|start|end|none|auto|full|px|hidden|semibold|bold|medium|wrap)/.test(s) || /^\d[\d.]* \d/.test(s) || /^[A-Z][a-z]+(?:[A-Z][a-z]+)+$/.test(s);

function isCode(node: ts.Node): boolean {
  for (let child: ts.Node = node, p = node.parent; p && !ts.isSourceFile(p); child = p, p = p.parent) {
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || (ts.isExpressionStatement(p) && p.expression === node) || ts.isTypeNode(p) || (ts.isCaseClause(p) && p.expression === child)) return true;
    if ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p)) && p.name === child) return true;
    if (ts.isPropertyAssignment(p) && !ts.isObjectLiteralExpression(child) && !ts.isArrayLiteralExpression(child) && CODE_ATTRS.test(p.name.getText()) && !['name', 'mode'].includes(p.name.getText())) return true;
    if (ts.isElementAccessExpression(p) && p.argumentExpression === child) return true;
    if (ts.isBinaryExpression(p) && /^[=!]==?$|^in$/.test(p.operatorToken.getText())) return true;
    if (ts.isJsxAttribute(p)) return CODE_ATTRS.test(p.name.getText());
    if (ts.isTaggedTemplateExpression(p)) return true;
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.expression !== child) {
      const callee = ts.isPropertyAccessExpression(p.expression) ? p.expression.name.text : p.expression.getText();
      if (CODE_CALLS.test(callee)) return true;
    }
    if (ts.isFunctionLike(p) || ts.isJsxExpression(p) && !ts.isJsxAttribute(p.parent)) return false;
  }
  return false;
}

/** Goes straight into an attribute the browser reads: `<div title="…">`, or an aria label on any tag. */
function inHostAttribute(node: ts.Node): boolean {
  let p = node.parent;
  while (ts.isParenthesizedExpression(p) || ts.isConditionalExpression(p) || ts.isJsxExpression(p) || (ts.isBinaryExpression(p) && !isPlus(p))) p = p.parent;
  if (!ts.isJsxAttribute(p)) return false;
  const tag = (p.parent.parent as ts.JsxOpeningLikeElement).tagName.getText();
  return /^[a-z]/.test(tag) || p.name.getText().startsWith('aria-');
}

/** All the text in one file. */
export function textIn(file: string, source: string): Found[] {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: Found[] = [];
  const add = (node: ts.Node, texts: string[], bare?: true) => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    for (const text of texts) if (hasWords(text)) found.push({ text, line, ...(bare && { bare }) });
  };
  const visit = (node: ts.Node, inside: boolean): void => {
    if (ts.isConditionalExpression(node) && endings(node)) return;
    if (ts.isJsxElement(node) && /^Tr?$/.test(node.openingElement.tagName.getText())) {
      add(node, everyForm(node, (choice) => formOfChildren(node.children, choice)));
      node.children.forEach((c) => visit(c, true));
      return;
    }
    if (ts.isJsxText(node)) {
      if (!inside) add(node, [tidy(jsxText(node.text))], true);
      return;
    }
    if (ts.isExpression(node) && (isText(node) || ts.isTemplateExpression(node) || (isPlus(node) && hasLiteral(node)))) {
      if (!isCode(node)) add(node, everyForm(node, (choice) => formOf(node, choice)).filter((s) => !looksLikeCode(s)), inHostAttribute(node) || undefined);
      // Words chosen inside a gap: `${on ? 'running' : 'stopped'}`
      if (!isText(node)) ts.forEachChild(node, (c) => visitGaps(c, inside));
      return;
    }
    ts.forEachChild(node, (c) => visit(c, inside));
  };
  /** Inside a sentence only the parts that are not already part of it. */
  const visitGaps = (node: ts.Node, inside: boolean): void => {
    if (isText(node as ts.Expression)) return;
    if (ts.isTemplateSpan(node)) {
      const e = unwrap(node.expression);
      if (hasLiteral(e)) ts.forEachChild(e, (c) => visitGaps(c, inside));
      else if (!endings(e)) visit(e, inside);
      return;
    }
    if (ts.isExpression(node) && hasLiteral(node)) return ts.forEachChild(node, (c) => visitGaps(c, inside));
    if (ts.isExpression(node) && endings(node)) return;
    visit(node, inside);
  };
  visit(sf, false);
  return found;
}
