import { Link } from '@tanstack/react-router';
import type { Product } from './contracts';

export function Card({ product }: { product: Product }) {
  return (
    <Link className="card" to="/products/$productId" params={{ productId: product.id }}>
      <img src={product.image.src} alt={product.image.alt} />
      <span className="sku">{product.sku}</span>
      <div>
        <h3>{product.name}</h3>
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
    </Link>
  );
}
