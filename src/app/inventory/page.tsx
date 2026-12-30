import type { Metadata } from 'next';
import { Stock } from '@/components/Stock';
import { jpDate, TONES, UPDATED } from '@/lib/cars';
import { LITE } from '@/lib/lite';
import { TEL_HREF, SHOP } from '@/lib/shop';

export const metadata: Metadata = {
  title: '在庫車一覧',
  description: `RX-7、ロードスター、シルビア、インプレッサ、ランエボなど、掲載中の${LITE.length}台をメーカー・価格・ミッション・色で探せます。毎日更新。`,
  alternates: { canonical: '/inventory' },
};

export default function InventoryPage() {
  const tones = TONES.filter((t) => LITE.some((c) => c.tone === t.key));
  return (
    <>
      <div className="page-head wrap wide">
        <h1>在庫車</h1>
        <p>{jpDate(UPDATED)}更新。未掲載の車もあります。<br />お探しの車は<a href={TEL_HREF}>{SHOP.tel}</a>までお問い合わせください。</p>
      </div>
      <Stock cars={LITE} tones={tones} />
    </>
  );
}
