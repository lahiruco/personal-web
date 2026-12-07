import Link from 'next/link';
import ProductCard from '@/components/products/ProductCard';
import { Product } from '@/types';

interface FeaturedProductsProps {
  products: Product[];
}

/** The featured product, set as an offer. */
export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  const featured = products.filter((p) => p.featured).slice(0, 2);
  if (featured.length === 0) return null;

  return (
    <section className="sec--l" aria-label="Featured products">
      <div className="container stack-xl">
        {featured.map((product, i) => (
          <ProductCard key={product.id} product={product} flip={i % 2 === 1} headingLevel="h2" />
        ))}
        <p className="meta">
          Study guides and tools for automotive technicians and learners.{' '}
          <Link href="/products" className="link">Shop all</Link>
        </p>
      </div>
    </section>
  );
}
