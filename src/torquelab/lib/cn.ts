/** Joins truthy class names. Local to TorqueLab so it has no site dependencies. */
export function cn(...classes: (string | undefined | null | false | 0)[]): string {
  return classes.filter(Boolean).join(' ');
}
