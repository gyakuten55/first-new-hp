import type { Metadata } from 'next';
import { Img } from '@/components/Img';
import { SHOP, TEL_HREF } from '@/lib/shop';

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
      <div className="page-head wrap"><h1>会社案内</h1></div>
      <div className="wrap sec"><Img className="photo wide" name="yard" widths={[900, 1700]} ratio={1700 / 1080} alt="店の外観" sizes="90vw" eager /></div>
      <section className="wrap sec cols" id="company">
        <div>
          <h2>会社概要</h2>
          <p style={{ marginTop: 18 }}>スポーツカー専門店として15年。年間およそ300台を買い取り、展示場には150台以上を展示しています。</p>
        </div>
        <table className="table">
          <tbody>{ROWS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="wrap sec cols" id="factory">
        <div>
          <h2>整備工場</h2>
          <p style={{ marginTop: 18 }}>認証工場で、国家二級整備士が作業します。車検、板金塗装、車高調や足まわりの取り付けも承ります。</p>
        </div>
        <Img className="photo" name="workshop" widths={[800]} ratio={4 / 3} alt="整備工場で作業中のRX-7" sizes="(max-width: 860px) 90vw, 55vw" />
      </section>
      <section className="wrap sec" id="access">
        <div className="top"><h2>アクセス</h2><a href={SHOP.map} target="_blank" rel="noopener noreferrer">Googleマップで開く</a></div>
        <iframe
          className="map"
          title="ファーストの地図"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP.address)}&z=14&hl=ja&output=embed`}
        />
        <p style={{ marginTop: 24 }}>国道16号沿い。北総線 白井駅から車で約7分。ご覧になりたい車がお決まりの場合は、事前にお電話ください。</p>
      </section>
    </>
  );
}
