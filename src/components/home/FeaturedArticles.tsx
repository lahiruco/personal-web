import Link from 'next/link';
import { Article } from '@/types';
import { formatDate } from '@/lib/utils';

interface FeaturedArticlesProps {
  articles: Article[];
  /** What sits beside the writing (the newsletter on the home page). */
  aside?: React.ReactNode;
}

/** The latest writing, the newest piece set large, on the one quiet band. */
export default function FeaturedArticles({ articles, aside }: FeaturedArticlesProps) {
  if (articles.length === 0) return null;
  const [latest, ...rest] = articles.slice(0, 3);
  const isSinhala = latest.language === 'si';

  return (
    <section className="sec band" aria-labelledby="writing-heading">
      <div className="container grid12">
        <div className="cols-1-7 stack-xl">
          <div className="head">
            <h2 id="writing-heading">Latest articles</h2>
            <p>
              Automotive engineering, microcontrollers and UI design, in English and Sinhala.{' '}
              <Link href="/blog" className="link">All articles</Link>
            </p>
          </div>

          <Link href={`/blog/${latest.slug}`} id={`article-card-${latest.slug}`} className="latest">
            <p className="meta">
              <time dateTime={latest.date}>{formatDate(latest.date)}</time>, {latest.readingTime}
              {isSinhala && <span className="font-sinhala">, සිංහල</span>}
            </p>
            <h3>{latest.title}</h3>
            <p className={isSinhala ? 'latest__excerpt' : undefined}>{latest.excerpt}</p>
          </Link>

          {rest.length > 0 && (
            <ul className="rows">
              {rest.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} id={`article-card-${a.slug}`} className="index-link index-link--dated">
                    <span className="i-date meta num">
                      <time dateTime={a.date}>{formatDate(a.date)}</time>
                    </span>
                    <h3 className="i-title">{a.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {aside && <div className="cols-9-12">{aside}</div>}
      </div>
    </section>
  );
}
