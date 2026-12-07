import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'outline';
  className?: string;
}

/** A plain label: the body face a step smaller, sentence case. */
export default function Badge({ children, className }: BadgeProps) {
  return <span className={cn('meta', className)}>{children}</span>;
}
