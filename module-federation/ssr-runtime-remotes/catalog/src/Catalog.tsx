import { useState } from 'react';
import { SearchIcon } from 'zephyr-examples-storefront/react';
import type { CatalogProps } from '../../shared/contracts';

export default function Catalog({
  products,
  open,
  ui,
  category,
  setCategory,
  ProductCard,
  add,
}: CatalogProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(0);
  const visible = products.filter(
    p =>
      (!category || category === p.category) &&
      [p.name, p.category, p.sku].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );
  if (sort) visible.sort((a, b) => sort * (a.price - b.price));
  return (
    <>
      <h2 className="vh">Products</h2>
      <div className="filters">
        {['', ...new Set(products.map(p => p.category))].map(item => (
          <button key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>
            {item || 'All'}
          </button>
        ))}
        <label className="pill">
          <SearchIcon />
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </label>
        <select
          className="sort"
          aria-label="Sort products"
          value={sort}
          onChange={e => setSort(Number(e.target.value))}
        >
          <option value={0}>Sort: Featured</option>
          <option value={1}>Price: low to high</option>
          <option value={-1}>Price: high to low</option>
        </select>
      </div>
      {visible.length ? (
        <div className="grid">
          {visible.map(product =>
            ProductCard && add ? (
              <ProductCard key={product.sku} product={product} open={open} add={add} ui={ui} />
            ) : (
              <ui.Card key={product.sku} product={product} photo={product.image} open={open} />
            )
          )}
        </div>
      ) : (
        <div className="none" role="status">
          No products match.{' '}
          <button
            onClick={() => {
              setQuery('');
              setCategory('');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </>
  );
}
