import { Download, Package } from 'lucide-react';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  /** Put the picture on the right. */
  flip?: boolean;
  headingLevel?: 'h2' | 'h3';
}

/** The product as an offer: its picture, what it is, the price and the one action. */
export default function ProductCard({ product, flip, headingLevel = 'h3' }: ProductCardProps) {
  const isDigital = product.type === 'digital';
  const Heading = headingLevel;

  return (
    <article className={`offer${flip ? ' offer--flip' : ''}`} id={`product-card-${product.id}`}>
      <div className="offer__pic ticks">
        <div data-slot={`product-${product.id}`} data-alt={product.title}>
          {product.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.title} width={1600} height={1200} />
          )}
        </div>
      </div>

      <div className="offer__text">
        <p className="meta">
          {isDigital ? 'Digital' : 'Physical'}
          {product.badge ? `, ${product.badge.toLowerCase()}` : ''}
        </p>
        <Heading>{product.title}</Heading>
        <p>{product.description}</p>

        <div className="offer__buy">
          <p className="offer__price num">
            {product.price === 0 ? (
              'Free'
            ) : (
              <>
                ${product.price}
                <span className="u">{product.currency}</span>
              </>
            )}
          </p>
          <a
            href={product.buyUrl}
            target={product.buyUrl !== '#' ? '_blank' : undefined}
            rel="noopener noreferrer"
            aria-label={`${product.price === 0 ? 'Download' : 'Buy'} ${product.title}`}
            className="btn btn--block"
          >
            {isDigital ? <Download size={16} aria-hidden /> : <Package size={16} aria-hidden />}
            {isDigital ? 'Download' : 'Order'}
          </a>
        </div>
      </div>
    </article>
  );
}
