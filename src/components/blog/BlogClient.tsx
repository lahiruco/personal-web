'use client';

import { useState, useMemo } from 'react';
import { Article } from '@/types';
import ArticleCard from '@/components/blog/ArticleCard';
import SearchBar from '@/components/blog/SearchBar';
import CategoryFilter from '@/components/blog/CategoryFilter';

interface BlogClientProps {
  articles: Article[];
  categories: string[];
}

export default function BlogClient({ articles, categories }: BlogClientProps) {
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('All');

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesCategory =
        category === 'All' || article.category.toLowerCase() === category.toLowerCase();
      const matchesSearch =
        article.title.toLowerCase().includes(search.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        article.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [articles, category, search]);

  return (
    <div>
      <div className="filters">
        <CategoryFilter categories={categories} active={category} onChange={setCategory} />
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {filteredArticles.length === 0 ? (
        <p className="empty" role="status">No articles found matching your query.</p>
      ) : (
        <ul className="rows">
          {filteredArticles.map((article) => (
            <li key={article.slug}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
