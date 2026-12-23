import type { Product, Photo } from './types.js';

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


export function createCatalog(urls: string[]) {
  const gallery: (Photo & { sku: string | null; view: 'front' | 'back' | 'catalog' | 'campaign' })[] = [
    {
      src: urls[0],
      sku: 'ZS-APP-001',
      view: 'front',
      alt: 'Yuna wears the washed black Edge Hoodie with NEVER LOCALHOST across the chest.',
      objectPosition: '50% 0%',
    },
    {
      src: urls[1],
      sku: 'ZS-APP-007',
      view: 'front',
      alt: 'Marek wears a silver field jacket with red piping and a PUBLIC ACCESS patch.',
      objectPosition: '50% 0%',
    },
    {
      src: urls[2],
      sku: 'ZS-APP-012',
      view: 'front',
      alt: 'Anya wears a faded red I <3 BYOC cap above a basketball court.',
      objectPosition: '50% 0%',
    },
    {
      src: urls[3],
      sku: 'ZS-ACC-021',
      view: 'back',
      alt: 'Ren carries a black ALWAYS ON EDGE pack with red zipper pulls on the stadium steps.',
      objectPosition: '40% 0%',
    },
    {
      src: urls[4],
      sku: null,
      view: 'campaign',
      alt: 'Marek, Yuna, Anya and Ren sit on sunlit stadium steps in the NEVER LOCALHOST collection.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[5],
      sku: 'ZS-APP-001',
      view: 'back',
      alt: 'Yuna wears the washed black Edge Hoodie with a plain back and the hood down.',
      objectPosition: '50% 40%',
    },
    {
      src: urls[6],
      sku: 'ZS-APP-001',
      view: 'catalog',
      alt: 'Washed black hoodie with a NEVER LOCALHOST chest print and a kangaroo pocket.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[7],
      sku: 'ZS-DSK-014',
      view: 'catalog',
      alt: 'Compact graphite keyboard with ivory keys, red accents and NEVER LOCALHOST on the spacebar.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[8],
      sku: 'ZS-APP-007',
      view: 'catalog',
      alt: 'Silver field jacket with red piping, four pockets and a PUBLIC ACCESS patch.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[9],
      sku: 'ZS-ACC-021',
      view: 'catalog',
      alt: 'Black ripstop backpack with red zipper pulls and ALWAYS ON EDGE on the front pocket.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[10],
      sku: 'ZS-ACC-003',
      view: 'catalog',
      alt: 'Slate ceramic mug with HOT RELOAD in ivory above a red underline.',
      objectPosition: '50% 50%',
    },
    {
      src: urls[11],
      sku: 'ZS-APP-012',
      view: 'catalog',
      alt: 'Faded red six-panel cap with I <3 BYOC embroidered in ivory.',
      objectPosition: '50% 50%',
    },
  ];
  const products: Product[] = gear.map(item => ({
    ...item,
    image: gallery.find(photo => photo.sku === item.sku && photo.view === 'catalog')!,
    looks: gallery.filter(photo => photo.sku === item.sku && photo.view !== 'catalog'),
  }));
  return { products, gallery, campaign: gallery.find(photo => photo.view === 'campaign')! };
}
