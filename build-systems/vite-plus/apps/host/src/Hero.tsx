import { useState } from "react";
import { products } from "@store/gear";

export default function Hero({ inspect }: { inspect: () => void }) {
  const product = products[0];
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
          <button className="btn" onClick={inspect}>
            Explore Vite+
          </button>
        </div>
      </div>
      <div className="views" role="group" aria-label="Edge Hoodie view">
        {product.looks.map((image, i) => (
          <button key={image.src} aria-pressed={i === view} onClick={() => setView(i)}>
            <img src={image.src} alt="" />
            {i ? "Back" : "Front"}
          </button>
        ))}
      </div>
    </>
  );
}
