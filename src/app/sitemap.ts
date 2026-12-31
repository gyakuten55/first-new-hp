import type { MetadataRoute } from 'next';
import { getPosts, SAMPLE } from '@/lib/blog';
import { CARS, carHref, photoSrc, UPDATED } from '@/lib/cars';
import { SHOP } from '@/lib/shop';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = SAMPLE ? [] : await getPosts();
  const pages = ['/', '/inventory', '/kaitori', '/testimonials', '/about', '/careers', '/contact', '/privacy-policy'];
  return [
    ...pages.map((p) => ({ url: SHOP.url + (p === '/' ? '' : p), ...(p === '/' || p === '/inventory' ? { lastModified: UPDATED } : {}) })),
    ...(posts.length ? [{ url: `${SHOP.url}/blog`, lastModified: posts[0].publishedAt }] : []),
    ...posts.map((p) => ({ url: `${SHOP.url}/blog/${p.id}`, lastModified: p.revisedAt })),
    ...CARS.map((c) => ({ url: SHOP.url + carHref(c), lastModified: c.since, images: [SHOP.url + photoSrc(c, c.photos[0].no)] })),
  ];
}
