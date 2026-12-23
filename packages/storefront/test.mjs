import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as views from 'zephyr-examples-storefront/react';
import { products, campaign, gallery } from 'zephyr-examples-storefront/server-catalog';

test('every catalog image resolves to the same file for the browser and server', () => {
  const browser = readFileSync(new URL(import.meta.resolve('zephyr-examples-storefront/catalog')), 'utf8');
  assert.equal(new Set(products.map(p => p.id)).size, 6);
  assert.equal(new Set(gallery.map(p => p.src)).size, 12);
  for (const photo of gallery) {
    assert.ok(browser.includes('./public' + photo.src));
    assert.ok(existsSync(new URL(import.meta.resolve('zephyr-examples-storefront/assets' + photo.src))));
    assert.ok(photo.alt);
  }
  for (const product of products) {
    assert.ok(product.image && product.options.length);
  }
});

test('React remotes can render with no browser or Angular runtime', () => {
  const product = products[0];
  const ui = { version: 'v1', Button: views.Button, Card: views.Card };
  const props = {
    product, products, ui, category: '', group: campaign, portrait: product.looks[0],
    channels: { catalog: 'Production' }, lines: [{ product, quantity: 1, option: product.options[0] }],
  };
  for (const name of ['Account', 'Campaign', 'Catalog', 'Checkout', 'Hero', 'ProductDetail', 'Recommendations']) {
    assert.ok(renderToStaticMarkup(createElement(views[name], props)).length > 0, name);
  }
});

test('toolbar renders the demo cart, channels and disabled controls during SSR', () => {
  function Host() {
    const cart = views.useCart([...products].reverse(), 'ssr-cart');
    const { channels } = views.useChannels();
    assert.equal(cart.count, 3);
    assert.deepEqual(cart.lines.map(line => line.product.id), ['edge-hoodie', 'snapshot-mug']);
    assert.equal(channels.product, 'Canary');
    return createElement(views.StoreToolbar, {
      logo: createElement(views.StoreLogo, { src: '/zephyr.svg' }),
      count: cart.count, inspect: true, mode: 'split', disabled: true,
    });
  }
  const html = renderToStaticMarkup(createElement(Host));
  assert.match(html, /Zephyr Store/);
  assert.match(html, /data-set="split" aria-pressed="true"/);
  assert.equal(html.match(/disabled=""/g)?.length, 3);
  assert.match(html, /Boundary Inspector on/);
  assert.match(html, /Inspect Config/);
});

test('the shell renders the default collection and leaves release controls to SSR', () => {
  const html = renderToStaticMarkup(createElement(views.Storefront, {
    products, campaign, logo: '/logo.svg', source: '/example', bundler: 'Rspack',
    views, providers: {}, inspector: null,
  }));
  assert.match(html, /Edge Hoodie/);
  assert.match(html, /Preview themes by region in this tab. Zephyr deployments stay unchanged/);
  assert.match(html, /href="\/example"/);
  assert.doesNotMatch(html, /href="#release"/);
  const hero = renderToStaticMarkup(createElement(views.Hero, {
    product: products[0], ui: views.emerald, compose() {},
    shopLink: createElement('a', { href: '/products' }, 'Shop'),
  }));
  assert.match(hero, /href="\/products"/);
  assert.doesNotMatch(hero, /href="#products"/);
});
