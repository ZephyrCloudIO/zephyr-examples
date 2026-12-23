import { Button } from 'zephyr-examples-storefront/react';
import type { Kit } from './contracts';
export { Button, Dialog, SearchIcon } from 'zephyr-examples-storefront/react';

export const Card: Kit['Card'] = ({ product, photo, open, quickAdd, build }) => (
  <article className="card" data-build={build}>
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
    {quickAdd && (
      <button className="quick" onClick={quickAdd.add}>
        Quick add · {quickAdd.option}
      </button>
    )}
  </article>
);

// The host can still render the store if the design system is unavailable.
export const fallback: Kit = {
  version: 'v1',
  Button,
  Card,
  tokens: {
    '--bg': '#09090b',
    '--deep': '#010101',
    '--surface': '#111114',
    '--raised': '#18181b',
    '--line': '#27272a',
    '--hair': '#ffffff14',
    '--text': '#fafafa',
    '--soft': '#a1a1aa',
    '--accent': '#10b981',
    '--accent-text': '#34d399',
    '--action': '#10b981',
    '--on-action': '#04130d',
    '--tint': '#10b9811a',
    '--card-r': '14px',
    '--btn-r': '8px',
    '--field-r': '8px',
  },
};
