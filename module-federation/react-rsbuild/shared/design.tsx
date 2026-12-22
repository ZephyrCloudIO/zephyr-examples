import type { Kit } from './contracts';

// Rspack resolves this path from the provider script, even inside the consumer.
export const entry = new URL('remoteEntry.js', new URL(__webpack_public_path__, location.href))
  .href;

export const Button: Kit['Button'] = ({ className = '', ...props }) => (
  <button {...props} className={'provider btn ' + className} />
);

export const Card: Kit['Card'] = ({ product, photo, open }) => (
  <article className="provider card">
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
  </article>
);
