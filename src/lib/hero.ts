import { CARS, carHref, isPriced, kmText } from './cars';

/**
 * トップの最初に出る車。店の在庫写真の壁と床だけを暗くしたもので、車の色や形は変えていない。
 * 画像は scripts/make-studio.py --hero が public/img/hero/ に作る（<id>-2000.webp / <id>-1100.webp / <id>-mask.webp）。
 * mask は車の形を抜いた型で、型式の文字を車の後ろに回すために使う。
 * 売れた車は「ご成約済み」と表示し、在庫中の車を先に出す。
 * em は文字列の幅（字の大きさ 1 に対する比。広い画面用とスマホ用）で、どの型式も画面の幅いっぱいに揃えるための値。
 */
const SOURCE: { id: string; code: string; em: [number, number]; name: string; year: string; paint: string }[] = [
  { id: 'AU7517000415', code: 'FD3S', em: [4.02, 2.24], name: 'アンフィニRX-7 タイプRB', year: '1997', paint: '#d90f1f' },
  { id: 'AU5974848960', code: 'KGC10', em: [5.05, 2.89], name: 'スカイライン 2000GT', year: '1971', paint: '#c9c5bd' },
  { id: 'AU7496920885', code: 'GDB', em: [3.29, 1.83], name: 'インプレッサ WRX STI', year: '2003', paint: '#1c50c8' },
  { id: 'AU7234066482', code: 'AE86', em: [4.09, 2.26], name: 'スプリンタートレノ GTアペックス', year: '1987', paint: '#ecebe6' },
  { id: 'AU7175481766', code: 'NA6CE', em: [5.42, 3.03], name: 'ロードスター Vスペシャル', year: '1991', paint: '#f2b005' },
  { id: 'AU6973714663', code: 'CT9A', em: [4.26, 2.36], name: 'ランサーエボリューションIX GSR', year: '2006', paint: '#b9bec6' },
  { id: 'AU7102149914', code: 'RPS13', em: [5.08, 2.89], name: '180SX タイプII', year: '1991', paint: '#73767c' },
];

export interface HeroCar {
  id: string;
  code: string;
  em: [number, number];
  name: string;
  paint: string;
  spec: string;
  price: string;
  href: string | null;
}

export const HERO: HeroCar[] = SOURCE.map((h) => {
  const car = CARS.find((c) => c.id === h.id);
  return {
    id: h.id,
    code: h.code,
    em: h.em,
    name: h.name,
    paint: h.paint,
    spec: car ? [`${car.year}年`, car.km ? kmText(car) : '走行不明', car.mission].filter(Boolean).join('　') : `${h.year}年`,
    price: car ? (isPriced(car) ? car.price.total : '応談') : '',
    href: car ? carHref(car) : null,
  };
}).sort((a, b) => Number(Boolean(b.href)) - Number(Boolean(a.href)));
