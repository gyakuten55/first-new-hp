import type { Metadata } from 'next';
import { AssessmentForm } from '@/components/AssessmentForm';
import { Cover } from '@/components/Cover';
import { Img } from '@/components/Img';
import { Ledger } from '@/components/Ledger';
import { Reach } from '@/components/Reach';
import { FAQ, STEPS } from '@/lib/buying';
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
      <Cover title="買取" photo={{ name: 'carrier', widths: [900, 1478], ratio: 1478 / 1108, alt: '積載車に載せたAE86トレノ' }} focus="50% 58%" cta>
        <a className="dock-cta" href="#form">無料買取査定</a>
      </Cover>

      <section className="duo first">
        <Img name="truck" widths={[800, 1400]} ratio={4 / 3} alt="引き取ったRX-7を載せた、自社の積載車" sizes="(max-width: 860px) 100vw, 50vw" />
        <div>
          <h2>買取について</h2>
          <dl className="terms">
            {BUYING.map((b) => <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="tone" id="results">
        <div className="wrap">
          <h2>買取実績</h2>
          <Ledger />
        </div>
      </section>

      <section className="wrap sec" id="flow">
        <h2>買取の流れ</h2>
        <ol className="steps">
          {STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><small>{s.when}</small><p>{s.text}</p></li>)}
        </ol>
      </section>
      <section className="wrap sec cols" id="faq">
        <h2>よくある質問</h2>
        <div className="faq">
          {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>

      <section className="split" id="form">
        <div className="split-info on-dark">
          <div>
            <h2>無料買取査定</h2>
            <p>お電話とLINEでも受け付けています。</p>
            <Reach line="車の写真を送って相談できます。" />
          </div>
        </div>
        <div className="split-form"><AssessmentForm /></div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
