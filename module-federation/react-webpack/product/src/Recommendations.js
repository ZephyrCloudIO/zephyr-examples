export default function Recommendations({ products, ui, open }) {
  return (
    <>
      <h2>Frequently Federated Together</h2>
      <div className="grid">
        {products.map(product => (
          <ui.Card
            key={product.sku}
            product={product}
            photo={product.looks[0] ?? product.image}
            open={open}
          />
        ))}
      </div>
    </>
  );
}
