'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { StockNav } from '@/lib/nav';
import { NAV, SHOP, TEL_HREF } from '@/lib/shop';
import { handover } from '@/lib/store';
import { AssessLink } from './AssessLink';

const PHOTOS: Record<string, string> = {
  '/kaitori': '/img/shop/carrier-900.webp',
  '/testimonials': handover(2),
  '/blog': '/img/shop/truck-800.webp',
  '/about': '/img/shop/yard-900.webp',
  '/careers': '/img/shop/staff-800.webp',
};

/** スマホの全画面メニュー */
export function Menu({ open, stock, current }: { open: boolean; stock: StockNav; current: (href: string) => 'page' | undefined }) {
  // 写真を読み込むのは、初めて開いたときから
  const [seen, setSeen] = useState(false);
  if (open && !seen) setSeen(true);

  return (
    <div id="menu" className="menu" data-on={open} inert={!open}>
      {seen && (
        <>
          <div className="menu-list">
            <Link className="menu-stock" href="/inventory" aria-current={current('/inventory')}>在庫車<small>{stock.all}台</small></Link>
            <ul className="menu-makers">
              {stock.makers.map((m) => (
                <li key={m.href}>
                  <Link href={m.href}>
                    <span className="car-photo"><img src={m.cars[0].photo} alt="" width={800} height={600} decoding="async" /></span>
                    {m.label}<small>{m.count}</small>
                  </Link>
                </li>
              ))}
            </ul>
            {NAV.filter((n) => n.href !== '/inventory').map((n) => (
              <Link key={n.href} className="menu-row" href={n.href} aria-current={current(n.href)}>
                {n.label}<img src={PHOTOS[n.href]} alt="" width={96} height={64} decoding="async" />
              </Link>
            ))}
            <Link className="menu-row" href="/contact" aria-current={current('/contact')}>お問い合わせ</Link>
            <p className="menu-out">
              <a href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a>
              <a href={SHOP.instagramSales} target="_blank" rel="noopener noreferrer">Instagram 販売</a>
              <a href={SHOP.instagramBuying} target="_blank" rel="noopener noreferrer">Instagram 買取</a>
            </p>
          </div>
          <div className="menu-foot">
            <a href={TEL_HREF}><b>{SHOP.tel}</b><small>{SHOP.hours}</small></a>
            <AssessLink>無料買取査定</AssessLink>
          </div>
        </>
      )}
    </div>
  );
}
