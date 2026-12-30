import type { CarLite } from './lite';

export interface Query { maker: string; price: string; mission: string; tone: string; sort: string }
export const EMPTY: Query = { maker: '', price: '', mission: '', tone: '', sort: '' };

export const PRICES = [
  { key: '-200', label: '200万円まで', test: (p: number) => p < 200 },
  { key: '200-300', label: '200万円台', test: (p: number) => p >= 200 && p < 300 },
  { key: '300-400', label: '300万円台', test: (p: number) => p >= 300 && p < 400 },
  { key: '400-', label: '400万円以上', test: (p: number) => p >= 400 },
];
export const MISSIONS = [
  { key: 'mt', label: 'マニュアル' },
  { key: 'at', label: 'オートマ' },
];

const last = Number.MAX_SAFE_INTEGER;
export const SORTS: { key: string; label: string; by: (a: CarLite, b: CarLite) => number }[] = [
  { key: '', label: '新しく入った順', by: (a, b) => b.since.localeCompare(a.since) },
  { key: 'low', label: '価格の安い順', by: (a, b) => (a.price ?? last) - (b.price ?? last) },
  { key: 'high', label: '価格の高い順', by: (a, b) => (b.price ?? 0) - (a.price ?? 0) },
  { key: 'new', label: '年式の新しい順', by: (a, b) => b.year - a.year },
  { key: 'old', label: '年式の古い順', by: (a, b) => a.year - b.year },
  { key: 'km', label: '走行距離の少ない順', by: (a, b) => (a.km ?? last) - (b.km ?? last) },
];

export function match(c: CarLite, q: Query): boolean {
  if (q.maker && c.maker !== q.maker) return false;
  if (q.tone && c.tone !== q.tone) return false;
  if (q.mission === 'mt' && !c.manual) return false;
  if (q.mission === 'at' && c.manual) return false;
  const band = PRICES.find((p) => p.key === q.price);
  if (band && (c.price === null || !band.test(c.price))) return false;
  return true;
}

export const search = (cars: CarLite[], q: Query) =>
  cars.filter((c) => match(c, q)).sort((SORTS.find((s) => s.key === q.sort) ?? SORTS[0]).by);

export const readQuery = (p: URLSearchParams): Query => ({
  maker: p.get('maker') ?? '',
  price: p.get('price') ?? '',
  mission: p.get('mission') ?? '',
  tone: p.get('tone') ?? '',
  sort: p.get('sort') ?? '',
});

export const writeQuery = (q: Query): string => {
  const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v));
  return p.size ? `?${p}` : '';
};
