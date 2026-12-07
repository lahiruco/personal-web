'use client';

interface CategoryFilterProps {
  categories: string[];
  active: string;
  onChange: (cat: string) => void;
}

export default function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  const all = ['All', ...categories];

  return (
    <div className="cluster" role="group" aria-label="Filter by category">
      {all.map((cat) => (
        <button
          key={cat}
          type="button"
          id={`filter-${cat.toLowerCase()}`}
          onClick={() => onChange(cat)}
          aria-pressed={cat === active}
          className="chip"
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
