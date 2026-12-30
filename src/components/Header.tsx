'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, SHOP, TEL_HREF } from '@/lib/shop';
import { Logo } from './Logo';

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.documentElement.classList.add('locked');
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const on = (href: string) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);

  return (
    <header className="head">
      <Link href="/" className="head-logo" aria-label="ファースト トップページ" onClick={() => setOpen(false)}>
        <Logo />
      </Link>
      <nav className="head-nav" aria-label="メインメニュー">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={on(n.href)}>{n.label}</Link>
        ))}
      </nav>
      <a className="head-tel" href={TEL_HREF}>
        {SHOP.tel}
      </a>
      <button type="button" className="head-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? '閉じる' : 'メニュー'}
      </button>
      <div id="menu" className="menu" hidden={!open}>
        {[...NAV, { href: '/contact', label: 'お問い合わせ' }].map((n) => (
          <Link key={n.href} href={n.href} aria-current={on(n.href)} onClick={() => setOpen(false)}>{n.label}</Link>
        ))}
        <p>
          <a href={TEL_HREF}>{SHOP.tel}</a>
          <br />{SHOP.hours}（{SHOP.closed}定休）
        </p>
      </div>
    </header>
  );
}
