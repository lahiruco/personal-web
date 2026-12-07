import { Metadata } from 'next';
import { products } from '@/data/products';
import ProductsClient from '@/components/products/ProductsClient';

export const metadata: Metadata = {
  title: 'Products & Store',
  description:
    'Study guides and digital resources for automotive technicians and learners by Lahiru Kumarasinghe.',
};

export default function ProductsPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Guides and digital resources</h1>
        <p className="lead">
          Study guides and tools for automotive technicians and learners. More products are on the way.
        </p>
      </header>

      <section className="sec--top page-end" aria-label="Products">
        <div className="container">
          <ProductsClient products={products} />
        </div>
      </section>
    </>
  );
}
