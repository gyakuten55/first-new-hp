/**
 * 各ページの最初に出る車。店の在庫写真の壁と床だけを暗くしたもので、車の色や形は変えていない。
 * 画像は scripts/make-hero.py が public/img/hero/ に作る（<id>-2000.webp / <id>-1100.webp / <id>-mask.webp）。
 * mask は車の形を抜いた型で、型式の文字を車の後ろに回すために使う。
 * 店の雰囲気を見せる画像で、在庫とは連動しない（車種名や価格は載せない）。name は読み上げ用。
 * em は文字列の幅（字の大きさ 1 に対する比。広い画面用とスマホ用）で、どの型式も画面の幅いっぱいに揃えるための値。
 */
export interface HeroCar {
  id: string;
  code: string;
  em: [number, number];
  name: string;
  paint: string;
}

export const HERO: HeroCar[] = [
  { id: 'AU7517000415', code: 'FD3S', em: [4.02, 2.24], name: 'アンフィニRX-7 タイプRB', paint: '#d90f1f' },
  { id: 'AU5974848960', code: 'KGC10', em: [5.05, 2.89], name: 'スカイライン 2000GT', paint: '#c9c5bd' },
  { id: 'AU7496920885', code: 'GDB', em: [3.29, 1.83], name: 'インプレッサ WRX STI', paint: '#1c50c8' },
  { id: 'AU7234066482', code: 'AE86', em: [4.09, 2.26], name: 'スプリンタートレノ GTアペックス', paint: '#ecebe6' },
  { id: 'AU7175481766', code: 'NA6CE', em: [5.42, 3.03], name: 'ロードスター Vスペシャル', paint: '#f2b005' },
  { id: 'AU6973714663', code: 'CT9A', em: [4.26, 2.36], name: 'ランサーエボリューションIX GSR', paint: '#b9bec6' },
  { id: 'AU7102149914', code: 'RPS13', em: [5.08, 2.89], name: '180SX タイプII', paint: '#73767c' },
];

/** 並びはそのままで、最初の車だけを変える。ページごとに違う車から始めるために使う */
export const heroFrom = (code?: string): HeroCar[] => {
  const i = Math.max(0, HERO.findIndex((c) => c.code === code));
  return [...HERO.slice(i), ...HERO.slice(0, i)];
};
