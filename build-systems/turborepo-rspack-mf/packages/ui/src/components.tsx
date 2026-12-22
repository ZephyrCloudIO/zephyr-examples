import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef } from 'react';
import type { Kit, Photo, Product } from './contracts';
import { emerald } from './tokens';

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
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button type="button" className="close" onClick={close} aria-label="Close">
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

export const Button = ({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...props} className={`btn ${className}`} />
);

export const Card = ({
  product,
  photo,
  open,
}: {
  product: Product;
  photo: Photo;
  open: (item: Product) => void;
}) => (
  <article className="card">
    <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.objectPosition }} />
    <span className="sku">{product.sku}</span>
    <div>
      <h3>
        <button type="button" onClick={() => open(product)}>
          {product.name}
        </button>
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

export const v1: Kit = { version: 'v1', tokens: emerald, Button, Card };
