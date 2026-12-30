import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CarItem } from '@/components/CarItem';
import { Gallery } from '@/components/Gallery';
import { Price } from '@/components/Price';
import { CARS, findCar, isPriced, jpDate, kmText, photoSrc, tidy, UPDATED, type Car } from '@/lib/cars';
import { LITE } from '@/lib/lite';
import { SHOP, TEL_HREF } from '@/lib/shop';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => CARS.map((c) => ({ id: c.id }));

const title = (c: Car) => `${c.maker} ${c.model} ${c.grade}`.trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = findCar((await params).id);
  if (!car) return { title: '掲載を終えた車', robots: { index: false } };
  const price = isPriced(car) ? `支払総額${car.price.total}万円` : '価格応談';
  return {
    title: `${title(car)}（${car.year}年・${car.mission}）`,
    description: `${title(car)}。${car.year}年式、走行${kmText(car)}、${car.mission}、${car.color}。${price}。千葉県白井市のスポーツカー専門店ファーストの在庫車です。`,
    alternates: { canonical: `/inventory/${car.id}` },
    openGraph: { images: [photoSrc(car, car.photos[0].no)] },
  };
}

/** 同じ説明文が何枚もの写真に付いているので、重なりを除いて並べる */
const says = (car: Car) => [...new Set(car.photos.map((p) => tidy(p.caption).trim()).filter((s) => s.length > 12))].slice(0, 9);

/** 「映像：DVD/－」のような空欄の記号を落とす */
const equip = (s: string) => tidy(s).replace(/[-－−]\/|\/[-－−](?=\/|$)/g, '').replace(/:/g, '：');

/** カーセンサーの保証欄は定型の宣伝文が続くので、期間と距離だけを取り出す */
function warranty(raw: string) {
  const s = tidy(raw);
  const term = s.match(/保証期間:(\S+?)(?=\s|保証距離|$)/)?.[1];
  const run = s.match(/保証距離:([\d,]+km|無制限)/)?.[1];
  if (!term) return /無/.test(s.slice(0, 6)) ? '保証は付きません。' : s;
  return `販売店保証が付きます。期間${term}${run ? `、走行${run}まで` : ''}。${s.includes('本体価格に含まれ') ? '保証の費用は車両本体価格に含まれています。' : ''}`;
}

export default async function CarPage({ params }: Props) {
  const car = findCar((await params).id);
  if (!car) notFound();

  const near = LITE.filter((c) => c.id !== car.id && (c.model === car.model || c.maker === car.maker))
    .sort((a, b) => Number(b.model === car.model) - Number(a.model === car.model))
    .slice(0, 3);
  const keys: [string, string][] = [
    ['年式', `${car.year}年`],
    ['走行距離', kmText(car)],
    ['ミッション', car.mission],
    ['修復歴', car.repaired],
  ];
  const spec: [string, React.ReactNode][] = [
    ['初度登録', car.era ? `${car.year}年（${car.era}）` : ''],
    ['駆動', car.drive],
    ['排気量', car.cc && `${Number(car.cc).toLocaleString()}cc`],
    ['色', car.color],
    ['車検', car.inspection],
    ['整備記録簿', car.records ? 'あり' : ''],
    ['車両重量', car.weight && `${Number(car.weight).toLocaleString()}kg`],
    ['寸法', car.size && `${car.size}mm`],
    ['定員', car.seats && `${car.seats}名`],
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: title(car),
    brand: { '@type': 'Brand', name: car.maker },
    model: car.model,
    vehicleModelDate: car.year,
    color: car.color,
    vehicleTransmission: car.mission,
    itemCondition: 'https://schema.org/UsedCondition',
    ...(car.km && { mileageFromOdometer: { '@type': 'QuantitativeValue', value: Math.round(Number(car.km) * 10000), unitCode: 'KMT' } }),
    image: car.photos.slice(0, 4).map((p) => SHOP.url + photoSrc(car, p.no)),
    url: `${SHOP.url}/inventory/${car.id}`,
    ...(isPriced(car) && {
      offers: {
        '@type': 'Offer',
        price: Math.round(Number(car.price.total) * 10000),
        priceCurrency: 'JPY',
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'AutoDealer', name: SHOP.name },
      },
    }),
  };

  const photos = car.photos.map((p) => ({
    src: photoSrc(car, p.no),
    small: photoSrc(car, p.no, true),
    alt: `${car.model}${p.place && p.place !== '未設定' ? `の${p.place}` : ''}`,
    text: tidy(p.caption),
  }));

  return (
    <>
      <article className="detail">
        <Gallery name={car.model} photos={photos} />
        <div className="panel">
          <p className="crumb"><Link href="/inventory">在庫車</Link>　/　<Link href={`/inventory?maker=${encodeURIComponent(car.maker)}#list`}>{car.maker}</Link></p>
          <h1>{car.model}</h1>
          <p className="grade">{car.grade}</p>
          <Price value={car.price.total} />
          {isPriced(car) && <p className="note">車両本体 {car.price.base}万円　{car.inspectionNote}</p>}
          <dl className="keys">
            {keys.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="btns">
            <Link className="btn" href={`/contact?car=${car.id}#form`}>この車について問い合わせる</Link>
            <a className="btn soft half" href={TEL_HREF}>{SHOP.tel}</a>
            <a className="btn soft half" href={SHOP.line} target="_blank" rel="noopener noreferrer">LINE</a>
          </div>
          <p className="note" style={{ marginTop: 16 }}>
            {jpDate(UPDATED)}現在の情報です。<a href={car.url} target="_blank" rel="noopener noreferrer">カーセンサーの掲載ページ</a>
          </p>
        </div>
      </article>

      <div className="wrap sec cols main">
        <section>
          <h2>コメント</h2>
          <ul className="says" style={{ marginTop: 22 }}>{says(car).map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
        <div className="stack">
          <section>
            <h2>仕様</h2>
            <dl className="spec">
              {spec.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>
          {car.equipment.length > 0 && <section><h2>装備</h2><p>{car.equipment.map(equip).join('、')}</p></section>}
          {car.warranty && <section><h2>保証</h2><p>{warranty(car.warranty)}</p></section>}
        </div>
      </div>

      {near.length > 0 && (
        <section className="wrap sec">
          <div className="top"><h2>{near[0].model === car.model ? car.model : car.maker}の在庫車</h2><Link href="/inventory">すべて見る</Link></div>
          <div className="cars">{near.map((c) => <CarItem key={c.id} car={c} />)}</div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
