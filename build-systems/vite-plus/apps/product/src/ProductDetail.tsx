import { useState } from "react";
import type { DetailProps } from "@store/gear/contracts";

export default function ProductDetail({ product, add, ui }: DetailProps) {
  const photos = [...product.looks, product.image];
  const [view, setView] = useState(0);
  const [option, setOption] = useState(product.options.includes("M") ? "M" : product.options[0]);
  return (
    <div className="detail">
      <img src={photos[view].src} alt={photos[view].alt} />
      {photos.length > 1 && (
        <div className="choices" role="group" aria-label="Product view">
          {photos.map((photo, i) => (
            <button key={photo.src} aria-pressed={i === view} onClick={() => setView(i)}>
              {i === photos.length - 1
                ? "Product only"
                : product.looks.length === 1
                  ? "On model"
                  : i === 0
                    ? "Front"
                    : "Back"}
            </button>
          ))}
        </div>
      )}
      <p>{product.description}</p>
      <div className="choices" role="group" aria-label="Choose an option">
        {product.options.map((value) => (
          <button key={value} aria-pressed={value === option} onClick={() => setOption(value)}>
            {value}
          </button>
        ))}
      </div>
      <ui.Button className="main" onClick={() => add(product, option)}>
        Add to cart · ${product.price}
      </ui.Button>
    </div>
  );
}
