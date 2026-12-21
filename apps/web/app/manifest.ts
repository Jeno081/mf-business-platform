import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MF Business — Maison Forlife',
    short_name: 'MF Business',
    description:
      'Téléphones originaux à Kinshasa : iPhone, Samsung Galaxy, Google Pixel, Huawei, Xiaomi, Honor et Oppo. Livraison 24–48 h, garantie 12 mois.',
    start_url: '/',
    scope: '/',
    id: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    prefer_related_applications: false,
    orientation: 'portrait',
    background_color: '#f3efe6',
    theme_color: '#0f0f0f',
    lang: 'fr',
    categories: ['shopping', 'business'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Catalogue',
        short_name: 'Catalogue',
        url: '/catalogue',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Mon panier',
        short_name: 'Panier',
        url: '/panier',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
    ],
  };
}
