import { Link } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variants: Record<Variant, string> = {
  primary: 'bg-tl-cyan text-tl-bg hover:bg-[#6ff0ff] border-tl-cyan',
  secondary: 'border-tl-line2 text-tl-fg hover:border-tl-steel hover:bg-tl-hover',
  ghost: 'border-transparent text-tl-muted hover:text-tl-fg hover:bg-tl-hover',
  danger: 'border-tl-red/40 text-tl-red hover:bg-tl-red/10',
};

const base =
  'inline-flex h-9 shrink-0 items-center whitespace-nowrap justify-center gap-2 border px-3.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export function Button({ variant = 'secondary', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={cn(base, variants[variant], className)} {...rest} />;
}

export function ButtonLink({
  href,
  variant = 'secondary',
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], className)}>
      {children}
    </Link>
  );
}
