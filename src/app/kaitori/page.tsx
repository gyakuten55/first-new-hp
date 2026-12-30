import type { Metadata } from 'next';
import { AssessmentForm } from '@/components/AssessmentForm';
import { Img } from '@/components/Img';
import { Ledger } from '@/components/Ledger';
import { FAQ, STEPS } from '@/lib/buying';
import { SHOP, TEL_HREF } from '@/lib/shop';
import { BUYING } from '@/lib/store';

export const metadata: Metadata = {
  title: 'スポーツカーの買取・無料査定',
  description: 'スポーツカー専門店の買取。出張査定は全国無料、車検切れやローン中の車も買い取ります。社外パーツと整備記録まで見て査定し、書類がそろえば即日お振り込みします。',
  alternates: { canonical: '/kaitori' },
};

const ld = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

export default function KaitoriPage() {
  return (
    <>
      <div className="page-head wrap">
        <h1>買取</h1>
        <p>スポーツカーの買取を行っています。出張査定は全国無料です。</p>
      </div>
      <div className="wrap sec"><Img className="photo" name="carrier" widths={[900, 1478]} ratio={1478 / 1108} alt="積載車に載せたAE86トレノ" sizes="90vw" eager style={{ aspectRatio: '2 / 1' }} /></div>

      <div className="wrap sec cols">
        <section>
          <h2 style={{ marginBottom: 28 }}>買取について</h2>
          <dl className="terms">
            {BUYING.map((b) => <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>)}
          </dl>
        </section>
        <section id="results">
          <h2 style={{ marginBottom: 28 }}>買取実績</h2>
          <Ledger />
        </section>
      </div>

      <div className="wrap sec cols main" id="form">
        <section>
          <h2 style={{ marginBottom: 36 }}>無料買取査定</h2>
          <AssessmentForm />
        </section>
        <div className="aside">
          <section>
            <h3>電話</h3>
            <p><a className="tel" href={TEL_HREF}>{SHOP.tel}</a></p>
            <p className="sub">{SHOP.hours}（{SHOP.closed}定休）</p>
          </section>
          <section>
            <h3>LINE</h3>
            <p className="sub" style={{ marginBottom: 16 }}>車の写真を送って相談できます。</p>
            <a className="btn soft" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINEを開く</a>
          </section>
        </div>
      </div>

      <section className="wrap sec cols" id="flow">
        <h2>買取の流れ</h2>
        <ol className="steps">
          {STEPS.map((s) => <li key={s.title}><h3>{s.title}<small>{s.when}</small></h3><p>{s.text}</p></li>)}
        </ol>
      </section>
      <section className="wrap sec cols" id="faq">
        <h2>よくある質問</h2>
        <div className="faq">
          {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
