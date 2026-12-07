import { Metadata } from 'next';
import { resources } from '@/data/resources';
import ResourcesClient from '@/components/resources/ResourcesClient';

export const metadata: Metadata = {
  title: 'Resources & Toolkit',
  description:
    'A curated stack of design tools, development libraries, automotive diagnostic software, and recommended books.',
};

export default function ResourcesPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Recommended tools and resources</h1>
        <p className="lead">
          Software, design tools, automotive diagnostic gear, and books that I use daily or highly recommend.
        </p>
      </header>

      <section className="sec--top page-end" aria-label="Resources">
        <div className="container">
          <ResourcesClient resources={resources} />
        </div>
      </section>
    </>
  );
}
