import Link from 'next/link';
import { CONTACT, NAV, SHOP, TEL_HREF } from '@/lib/shop';
import { Logo } from './Logo';

const OUT = [
  { label: 'Instagram 販売', href: SHOP.instagramSales },
  { label: 'Instagram 買取', href: SHOP.instagramBuying },
  { label: 'LINE', href: SHOP.line },
  { label: 'カーセンサー', href: SHOP.carsensor },
];

export function Footer() {
  return (
    <footer className="foot on-dark">
      <div className="wrap foot-cols">
        <div className="foot-shop">
          <a className="foot-tel" href={TEL_HREF}>{SHOP.tel}</a>
          <p>{SHOP.hours}（{SHOP.closed}定休）</p>
          <p>
            {SHOP.name}<br />
            〒{SHOP.zip} <span className="nb">{SHOP.address}</span><br />
            <a href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a>
          </p>
        </div>
        <nav className="foot-nav" aria-label="フッターメニュー">
          {[...NAV, CONTACT].map((n) => (
            <Link key={n.href} href={n.href}><span lang="en">{n.en}</span><small>{n.label}</small></Link>
          ))}
        </nav>
      </div>
      <Link className="foot-logo" href="/" aria-label="トップページへ"><Logo /></Link>
      <div className="wrap foot-end">
        <p>© {SHOP.name}</p>
        <nav aria-label="外部サイトとプライバシーポリシー">
          {OUT.map((o) => <a key={o.href} href={o.href} target="_blank" rel="noopener noreferrer">{o.label}</a>)}
          <Link href="/privacy-policy">プライバシーポリシー</Link>
        </nav>
      </div>
    </footer>
  );
}
