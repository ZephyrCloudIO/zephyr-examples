import type { ReactNode } from 'react';

interface FooterProps {
  tag: ReactNode;
  logo: ReactNode;
  source: string;
  releaseLink?: boolean;
  setCategory: (category: string) => void;
  compose: () => void;
}

export function StoreFooter({ tag, logo, source, setCategory, compose, releaseLink }: FooterProps) {
  return (
    <footer className="remote flush" data-region="host">
      {tag}
      <div className="cols">
        <div>
          {logo}
          <p>NEVER LOCALHOST · Drop 04</p>
        </div>
        <div>
          <h3>Shop</h3>
          {['Apparel', 'Desk Hardware', 'Accessories'].map(item => (
            <a href="#products" key={item} onClick={() => setCategory(item)}>
              {item}
            </a>
          ))}
        </div>
        <div>
          <h3>Collection</h3>
          <a href="#campaign">Lookbook</a>
          <a href="#cart">Your cart</a>
          <a href="#account">Account</a>
        </div>
        <div>
          <h3>Federation</h3>
          <a href="#top" onClick={compose}>
            Boundary inspector
          </a>
          <a href="#account">Release channels</a>
          {releaseLink && <a href="#release">Product card release</a>}
          <a href={source}>View source</a>
        </div>
      </div>
    </footer>
  );
}
