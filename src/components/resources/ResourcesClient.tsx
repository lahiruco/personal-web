'use client';

import { useState, useMemo } from 'react';
import { Resource, ResourceCategory } from '@/types';
import { Search } from 'lucide-react';

interface ResourcesClientProps {
  resources: Resource[];
}

const categories: { label: string; value: ResourceCategory | 'all' }[] = [
  { label: 'All',           value: 'all' },
  { label: 'Design',        value: 'design' },
  { label: 'Development',   value: 'development' },
  { label: 'Automotive',    value: 'automotive' },
  { label: 'Books',         value: 'books' },
  { label: 'Productivity',  value: 'productivity' },
  { label: 'Learning',      value: 'learning' },
];

export default function ResourcesClient({ resources }: ResourcesClientProps) {
  const [selectedCat, setSelectedCat] = useState<ResourceCategory | 'all'>('all');
  const [search, setSearch]           = useState('');

  const filtered = useMemo(() => {
    return resources.filter((item) => {
      const matchCat = selectedCat === 'all' || item.category === selectedCat;
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [resources, selectedCat, search]);

  return (
    <div>
      <div className="filters">
        <div className="cluster" role="group" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              id={`resource-cat-${cat.value}`}
              onClick={() => setSelectedCat(cat.value)}
              aria-pressed={selectedCat === cat.value}
              className="chip"
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="search">
          <Search size={16} aria-hidden />
          <input
            id="resources-search"
            name="q"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tools…"
            aria-label="Search tools"
            className="input"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty" role="status">No tools match that search.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">What it is</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col"><span className="visually-hidden">Link</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.description}</td>
                <td className="cap">{item.category}</td>
                <td>{item.free ? 'Free' : 'Paid'}</td>
                <td>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${item.name}`}
                    className="link"
                  >
                    Visit
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
