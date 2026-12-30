import { match, EMPTY, MISSIONS, PRICES, type Query } from './filter';
import { type CarLite, LITE } from './lite';

export interface NavCar { id: string; model: string; price: string; year: number; photo: string }
export interface NavLink { label: string; href: string; count: number }
export interface StockNav { all: number; cars: NavCar[]; makers: (NavLink & { cars: NavCar[] })[]; prices: NavLink[]; missions: NavLink[] }

const small = (c: CarLite): NavCar => ({ id: c.id, model: c.model, price: c.price === null ? '応談' : `${c.priceText}万円`, year: c.year, photo: c.photo });
const link = (name: keyof Query, key: string, label: string): NavLink => ({
  label, href: `/inventory?${new URLSearchParams({ [name]: key })}#list`, count: LITE.filter((c) => match(c, { ...EMPTY, [name]: key })).length,
});

/** メニューに出す、在庫の内訳。在庫データから作るので、毎日の更新で台数も写真も入れ替わる */
export const STOCK_NAV: StockNav = {
  all: LITE.length,
  cars: LITE.slice(0, 2).map(small),
  makers: [...new Set(LITE.map((c) => c.maker))]
    .map((m) => ({ ...link('maker', m, m), cars: LITE.filter((c) => c.maker === m).slice(0, 2).map(small) }))
    .sort((a, b) => b.count - a.count),
  prices: PRICES.map((p) => link('price', p.key, p.label)).filter((l) => l.count),
  missions: MISSIONS.map((m) => link('mission', m.key, m.label)).filter((l) => l.count),
};
