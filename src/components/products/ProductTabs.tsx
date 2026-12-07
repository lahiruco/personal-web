'use client';

import { ProductType } from '@/types';

interface ProductTabsProps {
  active: ProductType | 'all';
  onChange: (tab: ProductType | 'all') => void;
  available?: ProductType[];
}

const tabs: { label: string; value: ProductType | 'all' }[] = [
  { label: 'All products', value: 'all' },
  { label: 'Digital',      value: 'digital' },
  { label: 'Physical',     value: 'physical' },
];

export default function ProductTabs({ active, onChange, available }: ProductTabsProps) {
  const visibleTabs = available
    ? tabs.filter((t) => t.value === 'all' || available.includes(t.value))
    : tabs;
  if (visibleTabs.length <= 2) return null; // one type only: filtering adds nothing
  return (
    <div role="tablist" aria-label="Product type filter" className="cluster">
      {visibleTabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          id={`product-tab-${tab.value}`}
          onClick={() => onChange(tab.value)}
          className="chip"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
