import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { LITE } from '@/lib/lite';
import { SHOP, TEL_HREF } from '@/lib/shop';

export const metadata: Metadata = {
  title: 'お問い合わせ',
  description: '在庫車の確認、来店のご予約、整備やカスタムの相談はこちらから。電話、LINE、フォームで受け付けています。',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <div className="page-head wrap">
        <h1>お問い合わせ</h1>
        <p>在庫車、ご来店、整備やカスタムについてのお問い合わせはこちらから。買取の査定は<a href="/kaitori#form">無料査定フォーム</a>をご利用ください。</p>
      </div>
      <div className="wrap sec cols main">
        <ContactForm cars={LITE} />
        <div className="aside">
          <section>
            <h2>電話</h2>
            <p><a className="tel" href={TEL_HREF}>{SHOP.tel}</a></p>
            <p className="sub">{SHOP.hours}（{SHOP.closed}定休）</p>
          </section>
          <section>
            <h2>LINE</h2>
            <p style={{ marginTop: 12 }}><a className="btn soft" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINEを開く</a></p>
          </section>
          <section>
            <h2>店舗</h2>
            <p className="sub">〒{SHOP.zip} <span className="nb">{SHOP.address}</span><br /><a href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a></p>
          </section>
        </div>
      </div>
    </>
  );
}
