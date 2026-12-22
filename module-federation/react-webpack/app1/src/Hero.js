import { useState } from 'react';

export default function Hero({ product, compose }) {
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
          <button className="btn" onClick={compose}>
            See How Remotes Compose
          </button>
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
