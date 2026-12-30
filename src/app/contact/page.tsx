import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { Hero } from '@/components/Hero';
import { Reach } from '@/components/Reach';
import { heroFrom } from '@/lib/hero';
import { LITE } from '@/lib/lite';
import { pageName, SHOP } from '@/lib/shop';

export const metadata: Metadata = {
  title: 'お問い合わせ',
  description: '在庫車の確認、来店のご予約、整備やカスタムの相談はこちらから。電話、LINE、フォームで受け付けています。',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <Hero cars={heroFrom('NA6CE')} {...pageName('/contact')} />
      <section className="split" id="form">
        <div className="split-info">
          <div>
            <h2>お問い合わせ</h2>
            <p>在庫車、ご来店、整備やカスタムについてのお問い合わせはこちらから。買取の査定は<Link href="/kaitori#form">無料買取査定</Link>をご利用ください。</p>
            <Reach>
              <p>〒{SHOP.zip} <span className="nb">{SHOP.address}</span><br /><a href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a></p>
            </Reach>
          </div>
        </div>
        <div className="split-form"><ContactForm cars={LITE} /></div>
      </section>
    </>
  );
}
