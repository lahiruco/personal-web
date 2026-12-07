'use client';

import { Search } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = 'Search articles…' }: SearchBarProps) {
  return (
    <div className="search">
      <Search size={16} aria-hidden />
      <input
        id="blog-search"
        name="q"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search articles"
        className="input"
      />
    </div>
  );
}
