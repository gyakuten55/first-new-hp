'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import type { StockNav } from '@/lib/nav';
import { NAV, SHOP, TEL_HREF } from '@/lib/shop';
import { AssessLink } from './AssessLink';
import { Logo } from './Logo';
import { Menu } from './Menu';
import { Sheet, type Pane } from './Sheet';

const PANES: Record<string, Pane> = { '/inventory': 'stock', '/kaitori': 'kaitori', '/about': 'about' };

export function Header({ stock }: { stock: StockNav }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false); // スマホの全画面メニュー
  const [pane, setPane] = useState<Pane | null>(null); // パソコンで項目の下に開くパネル
  const timer = useRef(0);
  const head = useRef<HTMLElement>(null);

  const go = (next: Pane | null, wait = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPane(next), wait);
  };
  /** 通り過ぎただけでは開かず、パネルへ斜めに動かしても切り替わらないよう、少し待つ */
  const hover = (e: PointerEvent, next: Pane | null, wait: number) => {
    if (e.pointerType === 'mouse') go(next, wait);
  };
  const closeOnLink = (e: MouseEvent) => {
    if (!(e.target as Element).closest('a')) return;
    go(null);
    setMenu(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!menu && !pane) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const inside = head.current?.querySelector('.sheet')?.contains(document.activeElement);
      if (inside) head.current?.querySelector<HTMLElement>('.head-more[aria-expanded="true"]')?.focus();
      setPane(null);
      setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, pane]);

  useEffect(() => {
    if (!menu) return;
    const behind = document.querySelectorAll<HTMLElement>('main, .foot, .quick');
    const wide = window.matchMedia('(min-width: 1101px)');
    const close = () => setMenu(false);
    document.documentElement.classList.add('locked');
    behind.forEach((el) => { el.inert = true; });
    wide.addEventListener('change', close);
    return () => {
      document.documentElement.classList.remove('locked');
      behind.forEach((el) => { el.inert = false; });
      wide.removeEventListener('change', close);
    };
  }, [menu]);

  const on = (href: string) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);

  return (
    <>
      <div className="shade" data-on={pane !== null} onClick={() => go(null)} />
      <header
        ref={head}
        className="head"
        onClick={closeOnLink}
        onPointerLeave={(e) => hover(e, null, 220)}
        onBlur={(e) => { if (pane && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) go(null); }}
      >
        <Link href="/" className="head-logo" aria-label="ファースト トップページ">
          <Logo />
        </Link>
        <nav className="head-nav" aria-label="メインメニュー">
          {NAV.map((n) => {
            const p = PANES[n.href] ?? null;
            return (
              <div key={n.href} className="head-item" data-on={p !== null && p === pane} onPointerEnter={(e) => hover(e, p, 110)}>
                <Link href={n.href} aria-current={on(n.href)}>{n.label}</Link>
                {p && (
                  <button type="button" className="head-more" aria-expanded={p === pane} aria-controls="sheet" onClick={() => go(p === pane ? null : p)}>
                    <span className="vh">{n.label}のメニュー</span>
                    <svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
                  </button>
                )}
              </div>
            );
          })}
        </nav>
        <a className="head-tel" href={TEL_HREF}>
          <b>{SHOP.tel}</b>
          <small>{SHOP.hours}　{SHOP.closed}定休</small>
        </a>
        <AssessLink className="head-cta"><span>無料買取査定</span></AssessLink>
        <button type="button" className="head-btn" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <span className="vh">{menu ? 'メニューを閉じる' : 'メニューを開く'}</span>
          <i /><i />
        </button>
        <Sheet pane={pane} stock={stock} />
        <Menu open={menu} stock={stock} current={on} />
      </header>
    </>
  );
}
