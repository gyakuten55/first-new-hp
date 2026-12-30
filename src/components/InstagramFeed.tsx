'use client';

import { useEffect, useRef, useState } from 'react';
import { SHOP } from '@/lib/shop';

const ACCOUNTS = [
  { label: '販売', href: SHOP.instagramSales },
  { label: '買取', href: SHOP.instagramBuying },
];

/** Instagram 公式の埋め込み。開くたびに Instagram から最新の投稿を読み込む */
export function InstagramFeed() {
  return <div className="insta">{ACCOUNTS.map((a) => <Account key={a.href} {...a} />)}</div>;
}

function Account({ label, href }: { label: string; href: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  const name = new URL(href).pathname.replaceAll('/', '');

  // 中身の高さは Instagram から知らせてくる
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://www.instagram.com' || e.source !== frame.current?.contentWindow || typeof e.data !== 'string') return;
      try {
        const { type, details } = JSON.parse(e.data);
        if (type === 'MEASURE' && details.height > 200) setHeight(Math.min(details.height, 1200) + 2); // 上下の枠線の分を足す
      } catch { /* 高さ以外の知らせ */ }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <section>
      <h3>{label}<a href={href} target="_blank" rel="noopener noreferrer">@{name}</a></h3>
      <iframe ref={frame} src={`${href}embed/`} title={`Instagram ${label}（@${name}）の最新の投稿`} loading="lazy" style={{ height }} />
    </section>
  );
}
