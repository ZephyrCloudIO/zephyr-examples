import { getRouteApi } from '@tanstack/react-router';
import { products } from '../../shared/products';
import { Card } from '../../shared/Card';

// The shared router singleton resolves this route against the active RouterProvider.
const route = getRouteApi('/products');

export default function ProductList() {
  const { category, q = '', sort = 0 } = route.useSearch();
  const navigate = route.useNavigate();
  const visible = products.filter(
    p =>
      (!category || category === p.category) &&
      [p.name, p.category, p.sku].join(' ').toLowerCase().includes(q.trim().toLowerCase())
  );
  if (sort) visible.sort((a, b) => sort * (a.price - b.price));
  return (
    <section className="collection">
      <h1 className="display">Shop the Drop</h1>
      <div className="filters">
        {[undefined, ...new Set(products.map(p => p.category))].map(item => (
          <button
            key={item ?? 'all'}
            aria-pressed={item === category}
            onClick={() => navigate({ search: prev => ({ ...prev, category: item }) })}
          >
            {item ?? 'All'}
          </button>
        ))}
        <label className="pill">
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={q}
            onChange={e => {
              const value = e.target.value;
              void navigate({
                replace: true,
                search: prev => ({ ...prev, q: value || undefined }),
              });
            }}
          />
        </label>
        <select
          className="sort"
          aria-label="Sort products"
          value={sort}
          onChange={e => {
            const value = Number(e.target.value);
            void navigate({ search: prev => ({ ...prev, sort: value || undefined }) });
          }}
        >
          <option value={0}>Sort: Featured</option>
          <option value={1}>Price: low to high</option>
          <option value={-1}>Price: high to low</option>
        </select>
      </div>
      {visible.length ? (
        <div className="grid">
          {visible.map(product => (
            <Card key={product.sku} product={product} />
          ))}
        </div>
      ) : (
        <div className="none" role="status">
          No products match. <button onClick={() => navigate({ search: {} })}>Reset Filters</button>
        </div>
      )}
    </section>
  );
}
