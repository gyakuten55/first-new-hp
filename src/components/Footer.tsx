import Link from 'next/link';
import { NAV, SHOP, TEL_HREF } from '@/lib/shop';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="foot on-dark">
      <div className="wrap foot-cols">
        <div className="foot-main">
          <Logo className="foot-logo" />
          <a className="foot-tel" href={TEL_HREF}>{SHOP.tel}</a>
          <p>
            {SHOP.hours}（{SHOP.closed}定休）<br />
            〒{SHOP.zip} <span className="nb">{SHOP.address}</span>
          </p>
        </div>
        <nav aria-label="フッターメニュー">
          {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          <Link href="/contact">お問い合わせ</Link>
          <Link href="/privacy-policy">プライバシーポリシー</Link>
        </nav>
        <nav aria-label="外部サイト">
          <a href={SHOP.instagramSales} target="_blank" rel="noopener noreferrer">Instagram 販売</a>
          <a href={SHOP.instagramBuying} target="_blank" rel="noopener noreferrer">Instagram 買取</a>
          <a href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a>
          <a href={SHOP.carsensor} target="_blank" rel="noopener noreferrer">カーセンサー</a>
        </nav>
      </div>
      <p className="wrap foot-legal">© {SHOP.name}</p>
    </footer>
  );
}
