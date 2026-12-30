import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { Stock } from '@/components/Stock';
import { jpDate, TONES, UPDATED } from '@/lib/cars';
import { heroFrom } from '@/lib/hero';
import { LITE } from '@/lib/lite';
import { pageName, TEL_HREF, SHOP } from '@/lib/shop';

export const metadata: Metadata = {
  title: '在庫車一覧',
  description: `RX-7、ロードスター、シルビア、インプレッサ、ランエボなど、掲載中の${LITE.length}台をメーカー・価格・ミッション・色で探せます。毎日更新。`,
  alternates: { canonical: '/inventory' },
};

export default function InventoryPage() {
  const tones = TONES.filter((t) => LITE.some((c) => c.tone === t.key));
  return (
    <>
      <Hero cars={heroFrom('GDB')} {...pageName('/inventory')} />
      <div className="page-head wrap wide" id="list">
        <h2>在庫車</h2>
        <p>{jpDate(UPDATED)}更新。未掲載の車もあります。<br />お探しの車は<a href={TEL_HREF}>{SHOP.tel}</a>までお問い合わせください。</p>
      </div>
      <Stock cars={LITE} tones={tones} />
    </>
  );
}
