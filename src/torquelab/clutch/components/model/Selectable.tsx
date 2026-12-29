'use client';

import { useT } from '@/i18n/client';
import type { PartId } from '@/torquelab/clutch/content/components';
import { PARTS } from '@/torquelab/clutch/content/components';

export interface SelectProps {
  selected: PartId | null;
  onSelect: (id: PartId) => void;
}

/**
 * A clickable, keyboard-selectable SVG group. Mirrored copies pass `focusable={false}`
 * so each part is one tab stop and is announced once.
 */
export function Part({ id, selected, onSelect, focusable = true, children }: SelectProps & { id: PartId; focusable?: boolean; children: React.ReactNode }) {
  const t = useT();
  const isSel = selected === id;
  return (
    <g
      className="cl-part"
      data-selected={isSel || undefined}
      role={focusable ? 'button' : undefined}
      tabIndex={focusable ? 0 : -1}
      aria-label={t(focusable ? PARTS[id].name : undefined)}
      aria-pressed={focusable ? isSel : undefined}
      aria-hidden={focusable ? undefined : true}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(id);
        }
      }}
    >
      {children}
    </g>
  );
}
