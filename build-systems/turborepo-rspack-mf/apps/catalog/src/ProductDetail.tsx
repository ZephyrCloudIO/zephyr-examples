import { Button } from '@repo/ui/components';
import type { DetailProps } from '@repo/ui/contracts';
import { useState } from 'react';

export default function ProductDetail({ product, add }: DetailProps) {
  const photos = [...product.looks, product.image];
  const [view, setView] = useState(0);
  const [option, setOption] = useState(product.options.includes('M') ? 'M' : product.options[0]);
  return (
    <div className="detail">
      <img src={photos[view].src} alt={photos[view].alt} />
      {photos.length > 1 && (
        <fieldset className="choices" aria-label="Product view">
          {photos.map((photo, i) => (
            <button
              type="button"
              key={photo.src}
              aria-pressed={i === view}
              onClick={() => setView(i)}
            >
              {i === photos.length - 1
                ? 'Product only'
                : product.looks.length === 1
                  ? 'On model'
                  : i === 0
                    ? 'Front'
                    : 'Back'}
            </button>
          ))}
        </fieldset>
      )}
      <p>{product.description}</p>
      <fieldset className="choices" aria-label="Choose an option">
        {product.options.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={value === option}
            onClick={() => setOption(value)}
          >
            {value}
          </button>
        ))}
      </fieldset>
      <Button className="main" onClick={() => add(product, option)}>
        Add to cart · ${product.price}
      </Button>
    </div>
  );
}
