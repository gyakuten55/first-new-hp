import { type Car, CARS, isPriced, photoSrc } from './cars';

/** 一覧やトップの部品に渡す、写真や説明文を除いた軽い形 */
export interface CarLite {
  id: string;
  maker: string;
  model: string;
  grade: string;
  price: number | null;
  priceText: string;
  year: number;
  era: string;
  km: number | null;
  mission: string;
  manual: boolean;
  drive: string;
  cc: string;
  color: string;
  tone: string;
  paint: string;
  repaired: string;
  inspection: string;
  since: string;
  photo: string;
}

export const toLite = (c: Car): CarLite => ({
  id: c.id,
  maker: c.maker,
  model: c.model,
  grade: c.grade,
  price: isPriced(c) ? Number(c.price.total) : null,
  priceText: c.price.total,
  year: Number(c.year) || 0,
  era: c.era,
  km: c.km ? Number(c.km) : null,
  mission: c.mission,
  manual: /^\d?MT(?!モード)/.test(c.mission),
  drive: c.drive,
  cc: c.cc,
  color: c.color,
  tone: c.tone,
  paint: c.paint,
  repaired: c.repaired,
  inspection: c.inspection,
  since: c.since,
  photo: photoSrc(c, c.photos[0].no, true),
});

export const LITE: CarLite[] = CARS.map(toLite);
