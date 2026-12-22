import { Card } from '@repo/ui/components';
import type { RecommendationsProps } from '@repo/ui/contracts';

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
