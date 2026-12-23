import { Link } from '@tanstack/react-router';
import { Hero, type HeroProps } from 'zephyr-examples-storefront/react';

export default function RouterHero(props: HeroProps) {
  return (
    <Hero
      {...props}
      shopLink={
        <Link className="btn main" to="/products">
          Shop the Drop
        </Link>
      }
    />
  );
}
