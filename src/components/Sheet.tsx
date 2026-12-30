'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { NavCar, NavLink, StockNav } from '@/lib/nav';
import { SHOP, TEL_HREF } from '@/lib/shop';
import { Img } from './Img';

export type Pane = 'stock' | 'kaitori' | 'about';

const KAITORI = [
  { href: '/kaitori', label: '買取について' },
  { href: '/kaitori#results', label: '買取実績' },
  { href: '/kaitori#flow', label: '買取の流れ' },
  { href: '/kaitori#faq', label: 'よくある質問' },
  { href: '/kaitori#form', label: '無料買取査定' },
];
const ABOUT = [
  { href: '/about#company', label: '会社概要' },
  { href: '/about#factory', label: '整備工場' },
  { href: '/about#access', label: 'アクセス' },
  { href: '/contact', label: 'お問い合わせ' },
];

/** パソコンで、メニューの項目に触れると下に開くパネル */
export function Sheet({ pane, stock }: { pane: Pane | null; stock: StockNav }) {
  // 写真を読み込むのは、初めて開いたときから
  const [last, setLast] = useState<Pane | null>(null);
  if (pane && pane !== last) setLast(pane);

  return (
    <div id="sheet" className="sheet" data-on={pane !== null} inert={pane === null}>
      {last && (
        <>
          <div className="pane pane-stock" data-on={last === 'stock'} inert={last !== 'stock'}><StockPane stock={stock} /></div>
          <div className="pane" data-on={last === 'kaitori'} inert={last !== 'kaitori'}>
            <Links items={KAITORI} />
            <div className="pane-info">
              <a className="tel" href={TEL_HREF}>{SHOP.tel}</a>
              <p>{SHOP.hours}<br />{SHOP.closed}定休</p>
              <p><a href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a><br />車の写真を送って相談できます。</p>
            </div>
            <Img className="pane-photo" name="carrier" widths={[900, 1478]} ratio={1478 / 1108} alt="" sizes="50vw" />
          </div>
          <div className="pane" data-on={last === 'about'} inert={last !== 'about'}>
            <Links items={ABOUT} />
            <div className="pane-info">
              <p>〒{SHOP.zip}<br />{SHOP.address}</p>
              <p>{SHOP.hours}<br />{SHOP.closed}定休</p>
              <p><a href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a></p>
            </div>
            <Img className="pane-photo" name="yard" widths={[900, 1700]} ratio={1700 / 1080} alt="" sizes="50vw" />
          </div>
        </>
      )}
    </div>
  );
}

const Links = ({ items }: { items: { href: string; label: string }[] }) => (
  <ul className="pane-links">{items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
);

function StockPane({ stock }: { stock: StockNav }) {
  const [maker, setMaker] = useState<string | null>(null);
  const picked = stock.makers.find((m) => m.label === maker);
  const groups = [{ label: null, cars: stock.cars }, ...stock.makers];
  const list = (title: string, items: NavLink[]) => (
    <>
      <p className="pane-title">{title}</p>
      <ul>{items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}<small>{i.count}</small></Link></li>)}</ul>
    </>
  );
  return (
    <>
      <div className="pane-makers">
        <p className="pane-title">メーカー</p>
        <ul>
          {stock.makers.map((m) => (
            <li key={m.href} data-on={m.label === maker}>
              <Link href={m.href} onPointerEnter={() => setMaker(m.label)} onFocus={() => setMaker(m.label)}>{m.label}<small>{m.count}</small></Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="pane-more">
        {list('支払総額', stock.prices)}
        {list('ミッション', stock.missions)}
      </div>
      <div className="pane-cars">
        <p className="pane-title">{maker ?? '在庫車'}<Link href={picked?.href ?? '/inventory'}>{picked?.count ?? stock.all}台すべて見る</Link></p>
        <div className="pane-stack">
          {groups.map((g) => (
            <div key={g.label ?? ''} data-on={g.label === maker} inert={g.label !== maker}>
              {g.cars.map((c) => <PaneCar key={c.id} car={c} />)}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const PaneCar = ({ car }: { car: NavCar }) => (
  <Link className="car" href={`/inventory/${car.id}`}>
    <div className="car-photo"><img src={car.photo} alt="" width={800} height={600} decoding="async" /></div>
    <p><b>{car.model}</b><span>{car.price}</span></p>
  </Link>
);
