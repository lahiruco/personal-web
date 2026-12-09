import katex from 'katex';
import { cn } from '@/torquelab/lib/cn';

/**
 * TeX → HTML + MathML with KaTeX. Renders on the server for static content and
 * in the browser for interactive parts. `throwOnError` is on: a typo in a
 * formula should fail the build, not silently print red TeX to students.
 */
function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, { displayMode, throwOnError: true, output: 'htmlAndMathml', strict: 'warn' });
}

/** Inline maths inside a sentence. */
export function M({ children, className }: { children: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: render(children, false) }} />;
}

/** Display (block) maths. */
export function Formula({ tex, className, label }: { tex: string; className?: string; label?: string }) {
  return <div role="math" aria-label={label} className={cn('cl-math-display', className)} dangerouslySetInnerHTML={{ __html: render(tex, true) }} />;
}
