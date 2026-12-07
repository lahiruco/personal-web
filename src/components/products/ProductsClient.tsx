'use client';

import { useState, useMemo } from 'react';
import { Product, ProductType } from '@/types';
import ProductCard from '@/components/products/ProductCard';
import ProductTabs from '@/components/products/ProductTabs';

interface ProductsClientProps {
  products: Product[];
}

export default function ProductsClient({ products }: ProductsClientProps) {
  const [tab, setTab] = useState<ProductType | 'all'>('all');

  const availableTypes = useMemo(
    () => Array.from(new Set(products.map((p) => p.type))),
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (tab === 'all') return products;
    return products.filter((p) => p.type === tab);
  }, [products, tab]);

  return (
    <div className="stack-xl">
      <ProductTabs active={tab} onChange={setTab} available={availableTypes} />
      <div className="stack-xl">
        {filteredProducts.map((product, i) => (
          <ProductCard key={product.id} product={product} flip={i % 2 === 1} headingLevel="h2" />
        ))}
      </div>
    </div>
  );
}
