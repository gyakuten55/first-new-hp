import type { Metadata, Viewport } from 'next';
import { Anybody, Archivo } from 'next/font/google';
import localFont from 'next/font/local';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuickBar } from '@/components/QuickBar';
import { STOCK_NAV } from '@/lib/nav';
import { SHOP } from '@/lib/shop';
import './globals.css';

const en = Archivo({ variable: '--f-en', subsets: ['latin'], axes: ['wdth'], display: 'swap' });
/* 最初の画面の、車の後ろに立つ型式と英語のページ名に使う */
const code = Anybody({ variable: '--f-code', subsets: ['latin'], axes: ['wdth'], display: 'swap' });
/* 使っている文字だけの日本語フォント。ビルドの直前に scripts/fonts.mjs が作る */
const jp = localFont({
  variable: '--f-jp',
  src: [{ path: '../fonts/jp-400.woff2', weight: '400' }, { path: '../fonts/jp-700.woff2', weight: '700' }],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.url),
  title: { default: '株式会社ファースト｜千葉のスポーツカー専門店・販売と買取', template: '%s｜スポーツカー専門店ファースト' },
  description:
    '千葉県白井市、国道16号沿いのスポーツカー専門店。RX-7、シルビア、インプレッサ、ロードスターなど国産スポーツカーの在庫を毎日更新。買取は全国無料で出張査定します。',
  openGraph: { type: 'website', locale: 'ja_JP', siteName: SHOP.name, images: [{ url: '/img/og.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

const business = {
  '@context': 'https://schema.org',
  '@type': 'AutoDealer',
  name: SHOP.name,
  alternateName: SHOP.tradeName,
  url: SHOP.url,
  telephone: SHOP.tel,
  faxNumber: SHOP.fax,
  image: `${SHOP.url}/img/og.jpg`,
  address: { '@type': 'PostalAddress', postalCode: SHOP.zip, addressRegion: '千葉県', addressLocality: '白井市', streetAddress: '木831-11', addressCountry: 'JP' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '10:00',
    closes: '19:00',
  },
  sameAs: [SHOP.instagramSales, SHOP.instagramBuying, SHOP.carsensor],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={`${en.variable} ${code.variable} ${jp.variable}`}>
      <body>
        <a className="skip" href="#main">本文へ</a>
        <Header stock={STOCK_NAV} />
        <main id="main">{children}</main>
        <Footer />
        <QuickBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      </body>
    </html>
  );
}
