import { useState } from "react";
import { Dialog, products, type CatalogProps, type Product } from "@store/gear";
import ProductDetail from "./ProductDetail";

function SearchIcon() {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function Card({ product, open }: { product: Product; open: (product: Product) => void }) {
  const photo = product.image;
  return (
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
            product.badge === "Low Stock" ? "low" : product.badge === "Edge Exclusive" ? "hot" : ""
          }
        >
          {product.badge}
        </span>
      </div>
    </article>
  );
}

export default function Catalog({ add }: CatalogProps) {
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(0);
  const visible = products.filter(
    (p) =>
      (!category || category === p.category) &&
      [p.name, p.category, p.sku].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort) visible.sort((a, b) => sort * (a.price - b.price));
  return (
    <>
      <h2 className="vh">Products</h2>
      <div className="filters">
        {["", ...new Set(products.map((p) => p.category))].map((item) => (
          <button key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>
            {item || "All"}
          </button>
        ))}
        <label className="pill">
          <SearchIcon />
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          className="sort"
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(Number(e.target.value))}
        >
          <option value={0}>Sort: Featured</option>
          <option value={1}>Price: low to high</option>
          <option value={-1}>Price: high to low</option>
        </select>
      </div>
      {visible.length ? (
        <div className="grid">
          {visible.map((product) => (
            <Card key={product.sku} product={product} open={setSelected} />
          ))}
        </div>
      ) : (
        <div className="none" role="status">
          No products match.{" "}
          <button
            onClick={() => {
              setQuery("");
              setCategory("");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <ProductDetail
            product={selected}
            add={(item, option) => {
              add(item, option);
              setSelected(undefined);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
