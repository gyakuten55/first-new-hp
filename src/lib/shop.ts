/** 店の基本情報。ここを直せば全ページに反映される */
export const SHOP = {
  name: '株式会社ファースト',
  tradeName: 'オートディーラーファースト',
  url: 'https://www.ad-first.jp',
  tel: '047-492-4000',
  fax: '047-492-4002',
  zip: '270-1437',
  address: '千葉県白井市木831-11',
  hours: '10:00〜19:00',
  closed: '火曜・第1第3月曜',
  line: 'https://line.me/R/ti/p/@first1',
  instagramSales: 'https://www.instagram.com/autodealer.first/',
  instagramBuying: 'https://www.instagram.com/first.carbuyer/',
  map: 'https://www.google.com/maps/search/?api=1&query=%E5%8D%83%E8%91%89%E7%9C%8C%E7%99%BD%E4%BA%95%E5%B8%82%E6%9C%A8831-11',
  carsensor: 'https://www.carsensor.net/shop/chiba/303974001/',
  carsensorReviews: 'https://www.carsensor.net/shop/chiba/303974001/review/',
} as const;

export const TEL_HREF = `tel:${SHOP.tel}`;

export const NAV = [
  { href: '/inventory', label: '在庫車' },
  { href: '/kaitori', label: '買取' },
  { href: '/testimonials', label: '納車写真' },
  { href: '/about', label: '会社案内' },
  { href: '/careers', label: '採用情報' },
] as const;
