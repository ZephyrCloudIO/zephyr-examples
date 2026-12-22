import { products, campaign as group } from './products';

export default function Campaign() {
  const portrait = products[2].looks[0];
  return (
    <>
      <img loading="lazy" src={group.src} alt={group.alt} />
      <div>
        <figure>
          <img loading="lazy" src={portrait.src} alt={portrait.alt} />
        </figure>
        <h2 className="display">
          Push to prod.
          <br />
          Pull up at six.
        </h2>
        <p>The court is cracked. The lights still work. Meet us there after the last deploy.</p>
      </div>
    </>
  );
}
