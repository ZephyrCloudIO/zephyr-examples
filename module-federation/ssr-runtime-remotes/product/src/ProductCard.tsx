import type { CardProps } from '../../shared/contracts';

declare const __CARD_BUILD__: 'stable' | 'candidate';
export const build = __CARD_BUILD__;

// Rsbuild evaluates this branch separately for each release, in both environments.
export default function ProductCard({ product, open, add, ui }: CardProps) {
  const candidate = build === 'candidate';
  const photo = candidate && product.looks.length ? product.looks[0] : product.image;
  const option = product.options.includes('M') ? 'M' : product.options[0];
  return (
    <ui.Card
      product={product}
      open={open}
      photo={photo}
      build={build}
      quickAdd={candidate ? { option, add: () => add(product, option) } : undefined}
    />
  );
}
