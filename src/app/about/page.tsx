import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { Img } from '@/components/Img';
import { Workshop } from '@/components/Workshop';
import { heroFrom } from '@/lib/hero';
import { pageName, SHOP, TEL_HREF } from '@/lib/shop';

export const metadata: Metadata = {
  title: '会社案内・アクセス',
  description: `${SHOP.name}の会社概要とアクセス。${SHOP.address}、国道16号沿い。北総線 白井駅から車で約7分。営業時間${SHOP.hours}、定休日${SHOP.closed}。`,
  alternates: { canonical: '/about' },
};

const ROWS: [string, React.ReactNode][] = [
  ['会社名', SHOP.name],
  ['代表取締役', '安藤 翔司'],
  ['所在地', <>〒{SHOP.zip} <span className="nb">{SHOP.address}</span></>],
  ['電話', <a key="t" href={TEL_HREF}>{SHOP.tel}</a>],
  ['FAX', SHOP.fax],
  ['営業時間', SHOP.hours],
  ['定休日', SHOP.closed],
  ['業務内容', '新車（国産・外車）販売、中古車販売、買取、車検、板金塗装、バックオーダーシステム、カスタムプロデュース'],
];

export default function AboutPage() {
  return (
    <>
      <Hero cars={heroFrom('KGC10')} {...pageName('/about')} />
      <section className="wrap sec cols first" id="company">
        <div className="stay">
          <h2>会社概要</h2>
          <p className="lead">スポーツカー専門店として15年。年間およそ300台を買い取り、展示場には150台以上を展示しています。</p>
        </div>
        <table className="table">
          <tbody>{ROWS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
        </table>
      </section>
      <Workshop id="factory" />
      <section id="access">
        <div className="scene">
          <Img name="yard" widths={[900, 1700]} ratio={1700 / 1080} alt="店の外観" sizes="100vw" />
          <div className="dock"><div className="dock-title"><h2>アクセス</h2></div></div>
        </div>
        <div className="wrap sec cols" style={{ paddingTop: 'clamp(24px, 2.4vw, 40px)' }}>
          <div>
            <p className="lead">〒{SHOP.zip}<br />{SHOP.address}</p>
            <p style={{ margin: '12px 0 32px' }}>国道16号沿い。北総線 白井駅から車で約7分です。</p>
            <div className="btns"><a className="btn" href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a></div>
          </div>
          <iframe
            className="map"
            title="ファーストの地図"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP.address)}&z=14&hl=ja&output=embed`}
          />
        </div>
      </section>
    </>
  );
}
