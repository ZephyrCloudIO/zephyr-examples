import { useLocation, useNavigate, useSearch } from '@tanstack/react-router';
import { SearchIcon } from '../../shared/components';
import type { CatalogProps } from '../../shared/contracts';

export default function Catalog({ products, open, ui }: CatalogProps) {
  const { category = '', q: query = '', sort = 0 } = useSearch({ from: '__root__' });
  const navigate = useNavigate();
  const path = useLocation({ select: loc => loc.pathname });
  function filter(changes: { category?: string; q?: string; sort?: number }) {
    void navigate({
      to: path === '/' ? '/' : '/products',
      search: previous => ({ ...previous, ...changes }),
      replace: 'q' in changes,
      resetScroll: false,
    });
  }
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
          <button
            key={item}
            aria-pressed={item === category}
            onClick={() => filter({ category: item || undefined })}
          >
            {item || 'All'}
          </button>
        ))}
        <label className="pill">
          <SearchIcon />
          <input
            type="search"
            id="search"
            autoFocus={window.location.hash === '#search'}
            placeholder="Search products"
            aria-label="Search products"
            value={query}
            onChange={e => filter({ q: e.target.value || undefined })}
          />
        </label>
        <select
          className="sort"
          aria-label="Sort products"
          value={sort}
          onChange={e => filter({ sort: Number(e.target.value) || undefined })}
        >
          <option value={0}>Sort: Featured</option>
          <option value={1}>Price: low to high</option>
          <option value={-1}>Price: high to low</option>
        </select>
      </div>
      {visible.length ? (
        <div className="grid">
          {visible.map(product => (
            <ui.Card key={product.sku} product={product} photo={product.image} open={open} />
          ))}
        </div>
      ) : (
        <div className="none" role="status">
          No products match.{' '}
          <button
            onClick={() => {
              filter({ q: undefined, category: undefined, sort: undefined });
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </>
  );
}
