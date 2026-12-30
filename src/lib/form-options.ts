/**
 * フォームの選択肢。画面とメール本文の両方がここを見る。
 * 旧サイトは PHP 側に value→ラベルの対応表を別に持っていたため、
 * 選択肢を足すとメールの表記だけ古いままになる状態だった。
 */
export interface Option {
  value: string;
  label: string;
}

export const MANUFACTURERS: Option[] = [
  { value: 'toyota', label: 'トヨタ' },
  { value: 'nissan', label: '日産' },
  { value: 'honda', label: 'ホンダ' },
  { value: 'mazda', label: 'マツダ' },
  { value: 'subaru', label: 'スバル' },
  { value: 'mitsubishi', label: '三菱' },
  { value: 'suzuki', label: 'スズキ' },
  { value: 'daihatsu', label: 'ダイハツ' },
  { value: 'lexus', label: 'レクサス' },
  { value: 'other', label: 'その他' },
];

export const YEARS: Option[] = [
  ...Array.from({ length: 60 }, (_, i) => {
    const y = String(new Date().getFullYear() - i);
    return { value: y, label: `${y}年` };
  }),
  { value: 'older', label: 'それ以前' },
];

export const MILEAGES: Option[] = [
  { value: 'under-10000', label: '10,000km未満' },
  { value: '10000-30000', label: '10,000km〜30,000km' },
  { value: '30000-50000', label: '30,000km〜50,000km' },
  { value: '50000-70000', label: '50,000km〜70,000km' },
  { value: '70000-100000', label: '70,000km〜100,000km' },
  { value: 'over-100000', label: '100,000km以上' },
];

export const SELLING_TIMES: Option[] = [
  { value: 'immediate', label: '今すぐ（1週間以内）' },
  { value: 'within-1month', label: '1ヶ月以内' },
  { value: 'within-3months', label: '3ヶ月以内' },
  { value: 'undecided', label: 'まだ決めていない' },
];

export const INQUIRY_TYPES: Option[] = [
  { value: 'purchase', label: '車両購入について' },
  { value: 'sale', label: '車両売却について' },
  { value: 'maintenance', label: '整備・メンテナンスについて' },
  { value: 'other', label: 'その他' },
];

/** 未知の値が来てもメールが空欄にならないよう、値そのものを出しておく */
export const labelOf = (options: Option[], value: string) =>
  options.find((o) => o.value === value)?.label ?? value;
