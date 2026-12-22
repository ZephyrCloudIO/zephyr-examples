import { Card } from '@store/ui/components';
import type { RecommendationsProps } from '@store/ui/contracts';

export default function Recommendations({ products, open }: RecommendationsProps) {
  return (
    <>
      <h2>Frequently Federated Together</h2>
      <div className="grid">
        {products.map((product) => (
          <Card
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
