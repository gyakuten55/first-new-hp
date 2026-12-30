import Link from 'next/link';
import { CarItem } from '@/components/CarItem';
import { LITE } from '@/lib/lite';
import { SHOP, TEL_HREF } from '@/lib/shop';

export default function CarGone() {
  return (
    <>
      <div className="page-head wrap">
        <h1>この車は掲載を終了しました</h1>
        <p>同じ車種をお探しの方は、<a href={TEL_HREF}>{SHOP.tel}</a>までお問い合わせください。</p>
      </div>
      <section className="wrap sec">
        <div className="top"><h2>在庫車</h2><Link href="/inventory">すべて見る</Link></div>
        <div className="cars">{LITE.slice(0, 3).map((c) => <CarItem key={c.id} car={c} />)}</div>
      </section>
    </>
  );
}
