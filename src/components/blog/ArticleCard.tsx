import Link from 'next/link';
import { Article } from '@/types';
import { formatDate } from '@/lib/utils';

interface ArticleCardProps {
  article: Article;
}

/** One article as an index row: date, title and excerpt, category and length. */
export default function ArticleCard({ article }: ArticleCardProps) {
  const isSinhala = article.language === 'si';
  return (
    <Link href={`/blog/${article.slug}`} id={`article-card-${article.slug}`} className="index-link index-link--article">
      <span className="i-year meta num">
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </span>
      <div className="i-title stack-sm">
        <h3>{article.title}</h3>
        <p className={isSinhala ? 'font-sinhala meta' : 'meta'}>{article.excerpt}</p>
      </div>
      <span className="i-body tags">{article.tags.slice(0, 3).join(', ')}</span>
      <span className="i-meta meta">
        {article.category}
        <br />
        {article.readingTime}
        {isSinhala && (
          <>
            <br />
            <span className="font-sinhala">සිංහල</span>
          </>
        )}
      </span>
    </Link>
  );
}
