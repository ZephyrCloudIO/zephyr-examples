import { useEffect, useRef, type ReactNode } from 'react';
import type { Kit } from './contracts';

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button className="close" onClick={close} aria-label="Close">
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function SearchIcon() {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

export const Button: Kit['Button'] = ({ className = '', ...props }) => (
  <button {...props} className={'btn ' + className} />
);

export const Card: Kit['Card'] = ({ product, photo, open }) => (
  <article className="card">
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

export const fallback: Kit = { version: 'v1', name: 'Built-in v1.4', Button, Card };
