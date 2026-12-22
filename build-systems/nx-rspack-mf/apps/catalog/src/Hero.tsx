import { Button } from '@store/ui/components';
import { useState } from 'react';
import type { HeroProps } from '@store/ui/contracts';

export default function Hero({ product, compose }: HeroProps) {
  const [view, setView] = useState(0);
  const shot = product.looks[view];
  return (
    <>
      <img
        className="photo"
        src={shot.src}
        alt={shot.alt}
        style={{ objectPosition: shot.objectPosition }}
      />
      <div className="copy">
        <h1 className="display">
          Never
          <br />
          Localhost
        </h1>
        <div className="name">
          {product.name} <span>${product.price}</span> <small>{product.badge}</small>
        </div>
        <p>{product.description}</p>
        <div className="acts">
          <a className="btn main" href="#products">
            Shop the Drop
          </a>
          <Button onClick={compose}>See How Remotes Compose</Button>
        </div>
      </div>
      <fieldset className="views" aria-label="Edge Hoodie view">
        {product.looks.map((image, i) => (
          <button
            type="button"
            key={image.src}
            aria-pressed={i === view}
            onClick={() => setView(i)}
          >
            <img src={image.src} alt="" />
            {i ? 'Back' : 'Front'}
          </button>
        ))}
      </fieldset>
    </>
  );
}

export const deployment = new URL(__webpack_public_path__, document.baseURI).origin;
