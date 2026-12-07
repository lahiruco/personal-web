import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getArticleBySlug, getArticleSlugs } from '@/lib/mdx';
import ArticleHeader from '@/components/blog/ArticleHeader';
import ReadingProgress from '@/components/blog/ReadingProgress';
import { MDXComponents } from '@/components/mdx/MDXComponents';
import NewsletterBlock from '@/components/home/NewsletterBlock';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: 'Article Not Found' };

  return {
    title: article.frontmatter.title,
    description: article.frontmatter.excerpt,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const data = getArticleBySlug(slug);

  if (!data) {
    notFound();
  }

  const { frontmatter, content } = data;
  const isSinhala = frontmatter.language === 'si';

  return (
    <>
      <ReadingProgress />
      <article className="container article">
        <ArticleHeader article={frontmatter} />

        <div className={`article-body ${isSinhala ? 'sinhala-text' : ''}`}>
          <MDXRemote source={content} components={MDXComponents} />
        </div>

        <aside className="article-foot" aria-label="Newsletter">
          <NewsletterBlock />
        </aside>
      </article>
    </>
  );
}
