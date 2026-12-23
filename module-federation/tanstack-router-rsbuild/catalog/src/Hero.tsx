import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { HeroProps } from 'zephyr-examples-storefront/react';

export default function Hero({ product, compose, ui }: HeroProps) {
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
          <Link className="btn main" to="/products">
            Shop the Drop
          </Link>
          <ui.Button onClick={compose}>See How Remotes Compose</ui.Button>
        </div>
      </div>
      <div className="views" role="group" aria-label="Edge Hoodie view">
        {product.looks.map((image, i) => (
          <button key={image.src} aria-pressed={i === view} onClick={() => setView(i)}>
            <img src={image.src} alt="" />
            {i ? 'Back' : 'Front'}
          </button>
        ))}
      </div>
    </>
  );
}
