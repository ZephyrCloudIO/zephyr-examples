import type { Product } from './contracts';
import { gallery } from './images';
export const campaign = gallery.find(photo => photo.view === 'campaign')!;

const clothing = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const gear: Omit<Product, 'image' | 'looks'>[] = [
  {
    id: 'edge-hoodie',
    sku: 'ZS-APP-001',
    name: 'Edge Hoodie',
    category: 'Apparel',
    price: 88,
    badge: 'Edge Exclusive',
    options: clothing,
    description: 'Heavyweight 420 gsm fleece with a lined hood and a hidden cable pass-through.',
  },
  {
    id: 'mechanical-keyboard',
    sku: 'ZS-DSK-014',
    name: 'Sub-ms Mechanical Keyboard',
    category: 'Desk Hardware',
    price: 189,
    badge: 'New Drop',
    options: ['ANSI · Linear', 'ANSI · Tactile'],
    description: 'A compact graphite case, blank ivory keys and a NEVER LOCALHOST spacebar.',
  },
  {
    id: 'field-jacket',
    sku: 'ZS-APP-007',
    name: 'Federation Field Jacket',
    category: 'Apparel',
    price: 145,
    badge: 'Limited',
    options: clothing,
    description: 'Silver ripstop, four pockets and red piping. Cut wide for layering over fleece.',
  },
  {
    id: 'travel-pack',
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
    id: 'snapshot-mug',
    sku: 'ZS-ACC-003',
    name: 'Snapshot Ceramic Mug',
    category: 'Accessories',
    price: 24,
    badge: 'Best Seller',
    options: ['12 oz · Slate'],
    description: 'Matte slate ceramic with a wide handle and an ivory HOT RELOAD print.',
  },
  {
    id: 'studio-cap',
    sku: 'ZS-APP-012',
    name: 'Rolldown Studio Cap',
    category: 'Apparel',
    price: 36,
    badge: 'Low Stock',
    options: ['Adjustable · Red'],
    description: 'Washed red twill with a curved brim and raised I <3 BYOC embroidery.',
  },
];

export const products: Product[] = gear.map(item => ({
  ...item,
  image: gallery.find(photo => photo.sku === item.sku && photo.view === 'catalog')!,
  looks: gallery.filter(photo => photo.sku === item.sku && photo.view !== 'catalog'),
}));
