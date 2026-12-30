import type { Metadata } from 'next';
import { HandoverPhotos } from '@/components/HandoverPhotos';
import { jpDate, REVIEWS } from '@/lib/cars';
import { SHOP } from '@/lib/shop';
import { HANDOVERS } from '@/lib/store';
import { VOICES } from '@/lib/voices';

export const metadata: Metadata = {
  title: '納車写真とお客様の声',
  description: `ファーストで車を買った方の納車写真${HANDOVERS - 1}枚と、販売・買取のお客様からいただいた声です。`,
  alternates: { canonical: '/testimonials' },
};

export default function TestimonialsPage() {
  return (
    <>
      <div className="page-head wrap">
        <h1>納車写真</h1>
        <p>カーセンサーのクチコミ評価 {REVIEWS.rating}（{REVIEWS.reviews}件、{jpDate(REVIEWS.checked)}現在）　<a href={SHOP.carsensor} target="_blank" rel="noopener noreferrer">クチコミを読む</a></p>
      </div>
      <div className="wrap sec"><HandoverPhotos /></div>
      <section className="wrap sec cols" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <h2>お客様の声</h2>
        <div className="voices">
          {VOICES.map((v) => (
            <figure key={v.car}>
              <blockquote style={{ margin: 0 }}>{v.text}</blockquote>
              <figcaption>{v.car}　{v.kind}　{v.from} {v.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
