import type { Metadata } from 'next';
import { HandoverPhotos } from '@/components/HandoverPhotos';
import { Hero } from '@/components/Hero';
import { heroFrom } from '@/lib/hero';
import { jpDate, REVIEWS } from '@/lib/cars';
import { pageName, SHOP } from '@/lib/shop';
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
      <Hero cars={heroFrom('RPS13')} {...pageName('/testimonials')} />
      <div className="page-head wrap wide">
        <h2>納車写真</h2>
        <p>カーセンサーのクチコミ評価 <b className="score">{REVIEWS.rating}</b>（{REVIEWS.reviews}件、{jpDate(REVIEWS.checked)}現在）<br /><a href={SHOP.carsensorReviews} target="_blank" rel="noopener noreferrer">クチコミを読む</a></p>
      </div>
      <HandoverPhotos />
      <section className="wrap sec first">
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
