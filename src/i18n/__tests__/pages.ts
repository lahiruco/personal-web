/** Which source files each TorqueLab page is made of, followed through its imports. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export const SRC = path.resolve(import.meta.dirname, '../..');
const imports = new Map<string, string[]>();

function resolve(from: string, spec: string): string | null {
  if (!/^[@.]/.test(spec) || (spec.startsWith('@') && !spec.startsWith('@/'))) return null;
  const base = spec.startsWith('@/') ? path.join(SRC, spec.slice(2)) : path.resolve(path.dirname(from), spec);
  return [`${base}.tsx`, `${base}.ts`, `${base}/index.ts`, `${base}/index.tsx`, base].find((f) => existsSync(f) && statSync(f).isFile() && /\.tsx?$/.test(f)) ?? null;
}

/** For `import { a, b } from './index'`: only the files behind those names, not the whole folder. */
function throughIndex(index: string, names: ReadonlySet<string> | null): string[] {
  const sf = ts.createSourceFile(index, readFileSync(index, 'utf8'), ts.ScriptTarget.Latest, true);
  return sf.statements.flatMap((s) => {
    if (!ts.isExportDeclaration(s) || !s.moduleSpecifier || s.isTypeOnly) return [];
    const file = resolve(index, (s.moduleSpecifier as ts.StringLiteral).text);
    if (!file) return [];
    if (s.exportClause && ts.isNamedExports(s.exportClause) && names && !s.exportClause.elements.some((e) => !e.isTypeOnly && names.has(e.name.text))) return [];
    if (!s.exportClause && names && !exportsOf(file).some((n) => names.has(n))) return [];
    return [file];
  });
}

const ownExports = (source: string): string[] => [...source.matchAll(/^export (?:async )?(?:const|let|function|class) (\w+)/gm)].map((m) => m[1]);

const exported = new Map<string, string[]>();
function exportsOf(file: string): string[] {
  const known = exported.get(file);
  if (known) return known;
  const text = readFileSync(file, 'utf8');
  const names = ownExports(text);
  const more = path.basename(file).startsWith('index.') ? throughIndex(file, null).flatMap(exportsOf) : [];
  exported.set(file, [...names, ...more]);
  return exported.get(file)!;
}

function importsOf(file: string): string[] {
  const known = imports.get(file);
  if (known) return known;
  const found: string[] = [];
  imports.set(file, found);
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const add = (spec: string, names: ReadonlySet<string> | null) => {
    const target = resolve(file, spec);
    if (!target) return;
    if (!/\/index\.tsx?$/.test(target)) return void found.push(target);
    found.push(...throughIndex(target, names));
    // An index with code of its own, such as the list of engines, brings what that code uses.
    if (ownExports(readFileSync(target, 'utf8')).some((n) => !names || names.has(n))) found.push(...importsOf(target));
  };
  const visit = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) && !n.importClause?.isTypeOnly) {
      const b = n.importClause?.namedBindings;
      const names = b && ts.isNamedImports(b) ? new Set(b.elements.filter((e) => !e.isTypeOnly).map((e) => (e.propertyName ?? e.name).text)) : null;
      if (!names || names.size) add((n.moduleSpecifier as ts.StringLiteral).text, names);
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && !n.isTypeOnly) {
      const c = n.exportClause;
      add((n.moduleSpecifier as ts.StringLiteral).text, c && ts.isNamedExports(c) ? new Set(c.elements.map((e) => (e.propertyName ?? e.name).text)) : null);
    } else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(n.arguments[0])) add(n.arguments[0].text, null);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

/** Every file a page can show text from, relative to src/. */
export function filesOf(entry: string, stopAt: RegExp = /^$/): string[] {
  const seen = new Set<string>();
  const walk = (file: string): void => {
    const rel = path.relative(SRC, file);
    if (seen.has(rel) || stopAt.test(rel)) return;
    seen.add(rel);
    // An index file passes names on; its own imports are followed by name instead.
    if (!/(?:^|\/)index\.tsx?$/.test(rel)) importsOf(file).forEach(walk);
  };
  walk(path.join(SRC, entry));
  return [...seen].sort();
}
