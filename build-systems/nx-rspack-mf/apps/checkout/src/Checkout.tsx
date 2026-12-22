import { useState } from 'react';
import type { CheckoutProps } from '@store/ui/contracts';
import { Dialog } from '@store/ui/components';

const money = (amount: number) => '$' + amount.toFixed(2);

export default function Checkout({ lines, change, complete, ui }: CheckoutProps) {
  const [step, setStep] = useState<'cart' | 'review' | 'confirmed'>('cart');
  const count = lines.reduce((n, item) => n + item.quantity, 0);
  const subtotal = lines.reduce((n, item) => n + item.product.price * item.quantity, 0);
  const discount = subtotal * 0.2;
  const total = money(subtotal - discount);
  return (
    <>
      <div className="head">
        <h2>Your Cart</h2>
        <span aria-live="polite">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>
      {lines.map((line) => {
        const { product, option, quantity } = line;
        return (
          <div className="line" key={product.sku + option}>
            <img src={product.image.src} alt="" />
            <div>
              <b>{product.name}</b>
              <small>
                {option.length <= 3 ? 'Size ' : ''}
                {option}
              </small>
              <div className="step">
                <button
                  type="button"
                  aria-label={'Remove one ' + product.name + ' ' + option}
                  onClick={() => change(line, -1)}
                >
                  −
                </button>
                <output>{quantity}</output>
                <button
                  type="button"
                  aria-label={'Add one ' + product.name + ' ' + option}
                  onClick={() => change(line, 1)}
                >
                  +
                </button>
              </div>
            </div>
            <b>{money(quantity * product.price)}</b>
          </div>
        );
      })}
      {!count ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div className="row promo">
            <code>ZEPHYR20</code>
            <span className="good">20% off applied</span>
          </div>
          <div className="sum">
            <div className="row">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="row">
              <span>Promo ZEPHYR20</span>
              <span className="good">−{money(discount)}</span>
            </div>
            <div className="row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="row total">
              <b>Total</b>
              <b>{total}</b>
            </div>
          </div>
          <ui.Button className="main" onClick={() => setStep('review')}>
            Proceed to Checkout
          </ui.Button>
          <div className="sync">Cart state syncs across remotes</div>
        </>
      )}
      {step !== 'cart' && (
        <Dialog
          title={step === 'confirmed' ? 'Demo order confirmed' : 'Review your order'}
          close={() => setStep('cart')}
        >
          {step === 'confirmed' ? (
            <p>No payment was taken. Your demo cart is empty.</p>
          ) : (
            <>
              {lines.map(({ quantity, option, product }) => (
                <div className="row" key={product.sku + option}>
                  <span>
                    {quantity} × {product.name} · {option}
                  </span>
                  <b>{money(quantity * product.price)}</b>
                </div>
              ))}
              <p>Demo checkout includes free shipping and 20% off. No payment is required.</p>
              <ui.Button
                className="main"
                onClick={() => {
                  complete();
                  setStep('confirmed');
                }}
              >
                Place demo order · {total}
              </ui.Button>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}

export const deployment = new URL(__webpack_public_path__, document.baseURI).origin;
