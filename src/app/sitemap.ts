import type { MetadataRoute } from 'next';
import { CARS, carHref, photoSrc, UPDATED } from '@/lib/cars';
import { SHOP } from '@/lib/shop';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/inventory', '/kaitori', '/testimonials', '/about', '/careers', '/contact', '/privacy-policy'];
  return [
    ...pages.map((p) => ({ url: SHOP.url + (p === '/' ? '' : p), ...(p === '/' || p === '/inventory' ? { lastModified: UPDATED } : {}) })),
    ...CARS.map((c) => ({ url: SHOP.url + carHref(c), lastModified: c.since, images: [SHOP.url + photoSrc(c, c.photos[0].no)] })),
  ];
}
