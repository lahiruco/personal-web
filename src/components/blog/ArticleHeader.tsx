import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Article } from '@/types';
import { formatDate } from '@/lib/utils';

interface ArticleHeaderProps {
  article: Article;
}

export default function ArticleHeader({ article }: ArticleHeaderProps) {
  const isSinhala = article.language === 'si';
  return (
    <header className="article-head">
      <Link href="/blog" className="back">
        <ArrowLeft size={16} aria-hidden />
        Back to all articles
      </Link>

      <h1>{article.title}</h1>

      <p className={isSinhala ? 'lead sinhala-text' : 'lead'}>{article.excerpt}</p>

      <dl className="article-meta meta">
        <div>
          <dt className="visually-hidden">Published</dt>
          <dd><time dateTime={article.date}>{formatDate(article.date)}</time></dd>
        </div>
        <div>
          <dt className="visually-hidden">Reading time</dt>
          <dd>{article.readingTime}</dd>
        </div>
        <div>
          <dt className="visually-hidden">Category</dt>
          <dd>
            {article.category}
            {isSinhala && <span className="font-sinhala">, සිංහල</span>}
          </dd>
        </div>
        {article.tags && article.tags.length > 0 && (
          <div>
            <dt className="visually-hidden">Tags</dt>
            <dd>{article.tags.join(', ')}</dd>
          </div>
        )}
      </dl>
    </header>
  );
}
