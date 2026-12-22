import type { Product } from './contracts';
import { gallery } from './images';

function requiredPhoto(view: 'campaign' | 'catalog', sku: string | null) {
  const photo = gallery.find((item) => item.sku === sku && item.view === view);
  if (!photo) throw new Error(`Missing ${view} photo for ${sku ?? 'the campaign'}`);
  return photo;
}

export const campaign = requiredPhoto('campaign', null);

const clothing = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const gear: Omit<Product, 'image' | 'looks'>[] = [
  {
    sku: 'ZS-APP-001',
    name: 'Edge Hoodie',
    category: 'Apparel',
    price: 88,
    badge: 'Edge Exclusive',
    options: clothing,
    description: 'Heavyweight 420 gsm fleece with a lined hood and a hidden cable pass-through.',
  },
  {
    sku: 'ZS-DSK-014',
    name: 'Sub-ms Mechanical Keyboard',
    category: 'Desk Hardware',
    price: 189,
    badge: 'New Drop',
    options: ['ANSI · Linear', 'ANSI · Tactile'],
    description: 'A compact graphite case, blank ivory keys and a NEVER LOCALHOST spacebar.',
  },
  {
    sku: 'ZS-APP-007',
    name: 'Federation Field Jacket',
    category: 'Apparel',
    price: 145,
    badge: 'Limited',
    options: clothing,
    description: 'Silver ripstop, four pockets and red piping. Cut wide for layering over fleece.',
  },
  {
    sku: 'ZS-ACC-021',
    name: 'BYOC Travel Pack',
    category: 'Accessories',
    price: 124,
    badge: 'In Stock',
    options: ['24 L · Black'],
    description:
      'A 24-liter ripstop pack with mesh pockets, bright red pulls and an ALWAYS ON EDGE print.',
  },
  {
    sku: 'ZS-ACC-003',
    name: 'Snapshot Ceramic Mug',
    category: 'Accessories',
    price: 24,
    badge: 'Best Seller',
    options: ['12 oz · Slate'],
    description: 'Matte slate ceramic with a wide handle and an ivory HOT RELOAD print.',
  },
  {
    sku: 'ZS-APP-012',
    name: 'Rolldown Studio Cap',
    category: 'Apparel',
    price: 36,
    badge: 'Low Stock',
    options: ['Adjustable · Red'],
    description: 'Washed red twill with a curved brim and raised I <3 BYOC embroidery.',
  },
];

export const products: Product[] = gear.map((item) => ({
  ...item,
  image: requiredPhoto('catalog', item.sku),
  looks: gallery.filter((photo) => photo.sku === item.sku && photo.view !== 'catalog'),
}));
