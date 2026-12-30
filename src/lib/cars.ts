import data from '@/data/inventory.json';
import shop from '@/data/shop.json';
import studio from '@/data/studio.json';

export interface Photo { no: string; place: string; caption: string }

export interface Car {
  id: string;
  name: string;
  maker: string;
  model: string;
  grade: string;
  price: { total: string; base: string };
  year: string;
  era: string;
  km: string;
  mission: string;
  drive: string;
  cc: string;
  color: string;
  tone: string;
  paint: string;
  repaired: string;
  inspection: string;
  inspectionNote: string;
  warranty: string;
  records: boolean;
  seats: string;
  size: string;
  weight: string;
  equipment: string[];
  photos: Photo[];
  url: string;
  /** このサイトに初めて載った日 */
  since: string;
}

/** 新しく入った順 */
export const CARS: Car[] = [...(data.cars as Car[])].sort((a, b) => b.since.localeCompare(a.since));
export const UPDATED: string = data.updated;
export const REVIEWS: { rating: string; reviews: number; checked: string } = shop;

export const findCar = (id: string) => CARS.find((c) => c.id === id);

export const photoSrc = (car: Pick<Car, 'id'>, no: string, small = false) => `/cars/${car.id}/${no}${small ? '-s' : ''}.webp`;
/** 壁と床を暗くした画像。scripts/make-studio.py がまだ作っていない車は元の写真を使う */
export const hasStudio = (car: Pick<Car, 'id'>) => car.id in studio;
export const coverSrc = (car: Car, small = false) =>
  hasStudio(car) ? `/cars/${car.id}/studio${small ? '-s' : ''}.webp` : photoSrc(car, car.photos[0].no, small);
export const carHref = (car: Pick<Car, 'id'>) => `/inventory/${car.id}`;

export const isPriced = (car: Car) => /^\d/.test(car.price.total);
export const kmText = (car: Car) => (car.km ? `${car.km}万km` : '不明');

const EXCERPT = /[０-９Ａ-Ｚａ-ｚ．，／（）－：]/g;
/** 店の説明文は全角英数字が多く読みにくいので、表示のときだけ半角に寄せる */
export const tidy = (s: string) =>
  s.replace(EXCERPT, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');

export const jpDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};

export const TONES: { key: string; label: string; hex: string }[] = [
  { key: 'white', label: '白', hex: '#f1f1ee' },
  { key: 'silver', label: '銀', hex: '#b4b7ba' },
  { key: 'gray', label: '灰', hex: '#54575b' },
  { key: 'black', label: '黒', hex: '#17181a' },
  { key: 'red', label: '赤', hex: '#c8141e' },
  { key: 'maroon', label: '小豆', hex: '#5a1f28' },
  { key: 'orange', label: '橙', hex: '#e0641e' },
  { key: 'yellow', label: '黄', hex: '#e8b800' },
  { key: 'green', label: '緑', hex: '#1f5a3c' },
  { key: 'lightblue', label: '水色', hex: '#7fb2d0' },
  { key: 'blue', label: '青', hex: '#1c3f9c' },
  { key: 'purple', label: '紫', hex: '#4a3a78' },
  { key: 'brown', label: '茶', hex: '#5e4632' },
  { key: 'beige', label: 'ベージュ', hex: '#b7a283' },
  { key: 'pink', label: '桃', hex: '#d86a8c' },
];
