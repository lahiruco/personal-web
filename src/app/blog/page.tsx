import { Metadata } from 'next';
import { getAllArticles, getAllCategories } from '@/lib/mdx';
import BlogClient from '@/components/blog/BlogClient';

export const metadata: Metadata = {
  title: 'Blog & Articles',
  description:
    'Essays and articles on automotive electronics, UI/UX design, embedded systems, and tech in English and Sinhala.',
};

export default function BlogPage() {
  const articles   = getAllArticles();
  const categories = getAllCategories();

  return (
    <>
      <header className="container page-head">
        <h1>Articles and journal</h1>
        <p className="lead">
          Thoughts on automotive engineering, microcontrollers, UI design, and building physical-digital products.
        </p>
      </header>

      <section className="sec--top page-end" aria-label="Articles">
        <div className="container">
          <BlogClient articles={articles} categories={categories} />
        </div>
      </section>
    </>
  );
}
