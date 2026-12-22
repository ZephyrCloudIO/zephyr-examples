import type { CardProps } from '../../shared/contracts';

declare const __CARD_BUILD__: 'stable' | 'candidate';
export const build = __CARD_BUILD__;

// Rsbuild evaluates this branch separately for each release, in both environments.
export default function ProductCard({ product, open, add }: CardProps) {
  const candidate = build === 'candidate';
  const photo = candidate && product.looks.length ? product.looks[0] : product.image;
  const option = product.options.includes('M') ? 'M' : product.options[0];
  return (
    <article className="card" data-build={build}>
      <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.objectPosition }} />
      <span className="sku">{product.sku}</span>
      <div>
        <h3>
          <button onClick={() => open(product)}>{product.name}</button>
        </h3>
        <b>${product.price}</b>
        <span>{product.category}</span>
        <span
          className={
            product.badge === 'Low Stock' ? 'low' : product.badge === 'Edge Exclusive' ? 'hot' : ''
          }
        >
          {product.badge}
        </span>
      </div>
      {candidate && (
        <button className="quick" onClick={() => add(product, option)}>
          Quick add · {option}
        </button>
      )}
    </article>
  );
}
