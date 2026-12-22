import type { Photo } from './contracts';

export const gallery: (Photo & {
  sku: string | null;
  view: 'front' | 'back' | 'catalog' | 'campaign';
})[] = [
  {
    src: '/images/01-yuna-edge-hoodie.webp',
    sku: 'ZS-APP-001',
    view: 'front',
    alt: 'Yuna wears the washed black Edge Hoodie with NEVER LOCALHOST across the chest.',
    objectPosition: '50% 0%',
  },
  {
    src: '/images/02-marek-field-jacket.webp',
    sku: 'ZS-APP-007',
    view: 'front',
    alt: 'Marek wears a silver field jacket with red piping and a PUBLIC ACCESS patch.',
    objectPosition: '50% 0%',
  },
  {
    src: '/images/03-anya-studio-cap.webp',
    sku: 'ZS-APP-012',
    view: 'front',
    alt: 'Anya wears a faded red I <3 BYOC cap above a basketball court.',
    objectPosition: '50% 0%',
  },
  {
    src: '/images/04-ren-travel-pack.webp',
    sku: 'ZS-ACC-021',
    view: 'back',
    alt: 'Ren carries a black ALWAYS ON EDGE pack with red zipper pulls on the stadium steps.',
    objectPosition: '40% 0%',
  },
  {
    src: '/images/05-never-localhost-campaign.webp',
    sku: null,
    view: 'campaign',
    alt: 'Marek, Yuna, Anya and Ren sit on sunlit stadium steps in the NEVER LOCALHOST collection.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/06-yuna-edge-hoodie-back.webp',
    sku: 'ZS-APP-001',
    view: 'back',
    alt: 'Yuna wears the washed black Edge Hoodie with a plain back and the hood down.',
    objectPosition: '50% 40%',
  },
  {
    src: '/images/07-edge-hoodie.webp',
    sku: 'ZS-APP-001',
    view: 'catalog',
    alt: 'Washed black hoodie with a NEVER LOCALHOST chest print and a kangaroo pocket.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/08-mechanical-keyboard.webp',
    sku: 'ZS-DSK-014',
    view: 'catalog',
    alt: 'Compact graphite keyboard with ivory keys, red accents and NEVER LOCALHOST on the spacebar.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/09-federation-field-jacket.webp',
    sku: 'ZS-APP-007',
    view: 'catalog',
    alt: 'Silver field jacket with red piping, four pockets and a PUBLIC ACCESS patch.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/10-byoc-travel-pack.webp',
    sku: 'ZS-ACC-021',
    view: 'catalog',
    alt: 'Black ripstop backpack with red zipper pulls and ALWAYS ON EDGE on the front pocket.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/11-snapshot-mug.webp',
    sku: 'ZS-ACC-003',
    view: 'catalog',
    alt: 'Slate ceramic mug with HOT RELOAD in ivory above a red underline.',
    objectPosition: '50% 50%',
  },
  {
    src: '/images/12-rolldown-studio-cap.webp',
    sku: 'ZS-APP-012',
    view: 'catalog',
    alt: 'Faded red six-panel cap with I <3 BYOC embroidered in ivory.',
    objectPosition: '50% 50%',
  },
];
