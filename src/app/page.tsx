import Link from 'next/link';
import { Hero } from '@/components/Hero';
import { CarItem } from '@/components/CarItem';
import { Handover } from '@/components/Handover';
import { Img } from '@/components/Img';
import { InstagramFeed } from '@/components/InstagramFeed';
import { Workshop } from '@/components/Workshop';
import { REVIEWS } from '@/lib/cars';
import { HERO } from '@/lib/hero';
import { LITE } from '@/lib/lite';
import { SHOP, TEL_HREF } from '@/lib/shop';

export default function Home() {
  return (
    <>
      <h1 className="vh">スポーツカー専門店ファースト</h1>
      <Hero cars={HERO}>
        <Link href="/inventory">在庫車一覧</Link>
        <Link href="/kaitori#form">無料買取査定</Link>
      </Hero>

      <section className="wrap sec" style={{ paddingTop: 'clamp(72px, 9vw, 144px)' }}>
        <div className="top">
          <h2>在庫車</h2>
          <Link href="/inventory">{LITE.length}台すべて見る</Link>
        </div>
        <div className="cars short">{LITE.slice(0, 9).map((c) => <CarItem key={c.id} car={c} />)}</div>
      </section>

      <section className="band on-dark">
        <Img name="carrier" widths={[900, 1478]} ratio={1478 / 1108} alt="積載車に載せたAE86トレノ" sizes="(max-width: 860px) 100vw, 62vw" />
        <div className="wrap">
          <h2>買取</h2>
          <p style={{ margin: '20px 0 36px' }}>出張査定は全国無料です。車検切れの車も、ローンが残っている車も買い取ります。社外パーツや整備記録も査定に含めます。</p>
          <div className="btns">
            <Link className="btn red" href="/kaitori#form">無料買取査定</Link>
            <Link href="/kaitori">買取について</Link>
          </div>
        </div>
      </section>

      <section className="handed">
        <div className="wrap top">
          <h2>納車写真</h2>
          <p>カーセンサーのクチコミ評価 <b className="score">{REVIEWS.rating}</b>（{REVIEWS.reviews}件）</p>
          <Link href="/testimonials">すべて見る</Link>
        </div>
        <div className="mosaic">
          {[142, 126, 66, 134, 106].map((n, i) => <div key={n} data-big={i === 0}><Handover n={n} big={i === 0} alt="納車したお客様と車" /></div>)}
        </div>
      </section>

      <Workshop><div className="btns"><Link href="/about">会社案内</Link></div></Workshop>

      <section className="wrap sec">
        <div className="top"><h2>Instagram</h2></div>
        <InstagramFeed />
      </section>

      <section id="access">
        <div className="scene">
          <Img name="yard" widths={[900, 1700]} ratio={1700 / 1080} alt="店の外観" sizes="100vw" />
          <div className="dock"><div className="dock-title"><h2>店舗案内</h2></div></div>
        </div>
        <div className="wrap sec cols" style={{ paddingTop: 'clamp(24px, 2.4vw, 40px)' }}>
          <div>
            <p className="lead" style={{ margin: '0 0 32px' }}>国道16号沿い、展示場に150台以上あります。認証工場を併設し、整備とカスタムも店内で行っています。</p>
            <div className="btns">
              <Link className="btn" href="/contact">お問い合わせ</Link>
              <a href={SHOP.map} target="_blank" rel="noopener noreferrer">地図を開く</a>
            </div>
          </div>
          <dl className="spec" style={{ margin: 0 }}>
            <div><dt>住所</dt><dd>〒{SHOP.zip} <span className="nb">{SHOP.address}</span></dd></div>
            <div><dt>電話</dt><dd><a href={TEL_HREF}>{SHOP.tel}</a></dd></div>
            <div><dt>営業時間</dt><dd>{SHOP.hours}</dd></div>
            <div><dt>定休日</dt><dd>{SHOP.closed}</dd></div>
            <div><dt>最寄り駅</dt><dd>北総線 白井駅から車で約7分</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}
