import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { DetailProps } from '../../shared/contracts';
import { products } from '../../shared/products';

export default function ProductDetail({ productId, add }: DetailProps) {
  const product = products.find(item => item.id === productId)!;
  const photos = [...product.looks, product.image];
  const [view, setView] = useState(0);
  const [option, setOption] = useState(product.options.includes('M') ? 'M' : product.options[0]);
  return (
    <section className="detail">
      <div>
        <img src={photos[view].src} alt={photos[view].alt} />
        {photos.length > 1 && (
          <div className="choices" role="group" aria-label="Product view">
            {photos.map((photo, i) => (
              <button key={photo.src} aria-pressed={i === view} onClick={() => setView(i)}>
                {i === photos.length - 1
                  ? 'Product only'
                  : product.looks.length === 1
                    ? 'On model'
                    : i === 0
                      ? 'Front'
                      : 'Back'}
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <Link to="/products">← Back to products</Link>
        <h1 className="display">{product.name}</h1>
        <strong className="good">{product.badge}</strong> · {product.sku}
        <p>{product.description}</p>
        <div className="choices" role="group" aria-label="Choose an option">
          {product.options.map(value => (
            <button key={value} aria-pressed={value === option} onClick={() => setOption(value)}>
              {value}
            </button>
          ))}
        </div>
        <button className="btn main" onClick={() => add(product, option)}>
          Add to cart · ${product.price}
        </button>
      </div>
    </section>
  );
}
