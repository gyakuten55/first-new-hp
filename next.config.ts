import type { NextConfig } from 'next';

/** 旧サイトの URL（.html 時代のもの・今回なくしたページ）を新しいページへ恒久転送する */
const MOVED = [
  ['/index.html', '/'],
  ['/about.html', '/about'],
  ['/careers.html', '/careers'],
  ['/contact.html', '/contact'],
  ['/inventory.html', '/inventory'],
  ['/privacy-policy.html', '/privacy-policy'],
  ['/testimonials.html', '/testimonials'],
  ['/thank_you.php', '/'],
  ['/contact_thanks.php', '/contact'],
  ['/rental.html', '/'],
  ['/rental', '/'],
] as const;

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  poweredByHeader: false,
  // next dev が AGENTS.md を書き出すのを止める
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return MOVED.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        // 確認用の *.vercel.app を検索結果に出さない。本番ドメインには付かない
        source: '/:path*',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        source: '/:dir(cars|img)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
