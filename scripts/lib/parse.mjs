import sharp from 'sharp';

export const cleanText = (s) => (s ?? '').replace(/[\s\u3000]+/g, ' ').trim();

export const parsePrice = (s) => {
  const m = cleanText(s).replace(/[,\s]/g, '').match(/\d+(?:\.\d+)?/);
  if (m) return String(Number(m[0]));
  return s?.includes('応談') ? '応談' : '';
};

/** 車名 → メーカー。一覧からメーカー名が取れなかったときの保険 */
const MODEL_TO_MAKER = {
  マツダ: ['ロードスター', 'RX-7', 'RX-8', 'アンフィニ'],
  トヨタ: ['GR86', '86', 'スープラ', 'セルシオ', 'ソアラ', 'クラウン', 'アルテッツァ', 'レビン', 'トレノ', 'MR-S', 'MR2', 'アリスト', 'センチュリー', 'スターレット', 'チェイサー', 'マークII', 'セリカ'],
  日産: ['スカイライン', '180SX', 'フェアレディ', 'シルビア', 'ローレル', 'GT-R', 'ステージア'],
  スバル: ['インプレッサ', 'WRX', 'BRZ', 'レガシィ'],
  ホンダ: ['プレリュード', 'インテグラ', 'ビート', 'アコード', 'シビック', 'フィット', 'S2000', 'NSX', 'S660', 'CR-X'],
  三菱: ['ランサー', 'GTO', 'コルト', 'FTO'],
  スズキ: ['カプチーノ', 'スイフト', 'アルト'],
  ダイハツ: ['コペン'],
  レクサス: ['GS', 'LS', 'IS', 'RC', 'LC'],
  GMC: ['ユーコン'],
  BMW: ['シリーズ', 'M3', 'M4'],
};
const MAKERS = ['トヨタ', '日産', 'ホンダ', 'マツダ', 'スバル', '三菱', 'スズキ', 'ダイハツ', 'レクサス', 'いすゞ', '光岡', 'BMW', 'GMC', 'ポルシェ', 'メルセデス・ベンツ', 'アウディ', 'シボレー', 'フォルクスワーゲン', 'フェラーリ', 'ランボルギーニ', 'アルファロメオ', 'フィアット', 'ルノー', 'プジョー', 'シトロエン', 'ボルボ', 'ジャガー', 'キャデラック', 'ジープ', 'フォード', 'クライスラー', 'ハマー', 'ロータス', 'ダッジ'];

export function guessMaker(fromList, model, title) {
  const hit = MAKERS.find((m) => fromList === m) ?? MAKERS.find((m) => fromList && fromList.includes(m));
  if (hit) return hit;
  for (const [maker, words] of Object.entries(MODEL_TO_MAKER)) if (words.some((w) => model.includes(w))) return maker;
  const nfkc = (title ?? '').normalize('NFKC');
  return MAKERS.find((m) => nfkc.includes(m)) ?? '';
}

/**
 * 「ロードスター 1.6 Vスペシャル … RG車高調 ワタナベ15AW…」のような掲載名から
 * 車名とグレードだけを取り出す。装備やパーツの説明が始まった所で切る。
 */
const NOT_GRADE = [
  '車高調', 'AW', 'エアロ', 'マフラー', 'ナビ', 'ETC', 'HID', 'LED', 'カメラ', 'ドラレコ', 'タワーバー', 'スピーカー', 'シート',
  'ウイング', 'インタークーラー', 'エアクリ', 'ラジエーター', 'キーレス', 'スモーク', 'オーナー', '記録簿', '取説', '整備', 'タイヤ',
  'フルノーマル', '新品', '交換', '純正', 'カロッツ', 'ケンウッド', 'アルパイン', 'ストラーダ', 'BLTZ', 'BLITZ', 'TEIN', 'WORK', 'RAYS', 'HKS',
  'ENKEI', 'RSアイザワ', 'Bluetooth', 'フジツボ', '柿本', 'RECARO', 'BRIDE', 'MOMO', 'クスコ', 'ラルグス', 'モデリスタ', 'TRD', 'RE雨宮',
  '塗装', 'ペント', 'ハードトップ', 'サンルーフ', 'レザー', '革', '木目', '請求書', '納品書', '明細', 'ディーラー', 'ユーザー', '仕入', '法人',
  'トレノフェイス', '公認', 'レトロフィット', '外装色', '張替', '幌', 'レストア', 'オーバーホール', '走行', '足回り', 'セキュリティ', 'エアコン',
  'メーター', '令和', '平成', '車両', 'キャブ', 'ターボエンジン', 'エンジン', 'モデル', 'ナンバー', '仕様車',
];
export function extractModelAndGrade(name) {
  const [model = '', ...rest] = (name ?? '').split(' ');
  const grade = [];
  for (const token of rest) {
    if (NOT_GRADE.some((w) => token.includes(w))) break;
    grade.push(token);
  }
  return { model, grade: grade.join(' ') };
}

/** 「2028(R10)年5月」→「2028年5月」、残りなしは新規取得 */
export function shortInspection(s) {
  const m = s.match(/((?:19|20)\d{2})(?:\([^)]*\))?年\s*(\d{1,2})月/);
  if (m) return `${m[1]}年${m[2]}月まで`;
  if (s.includes('新規取得')) return 'なし（購入時に新規取得）';
  return s && s !== '－' ? s.slice(0, 24) : '';
}

/**
 * 写真は 1 台に最大 90 枚ほどある。店が並べた先頭の 9 枚に、
 * スポーツカーで必ず見られる場所（エンジン・メーター・足まわりなど）を足して選ぶ。
 */
const WANTED = ['エンジンルーム', 'スピードメーター', 'タイヤ・ホイール', 'シフトレバー', '運転席', '後', '右斜後', 'インパネ全体', '排気口', '付属品'];
export function pickPhotos(all, max) {
  const usable = [];
  const seen = new Set();
  for (const p of all) {
    if (!p.url || /[ＡＢAB]プラン/.test(p.plan)) continue;
    const no = p.url.match(/_(\d+)_001\.jpe?g/i)?.[1] ?? (/_001\.jpe?g/i.test(p.url) ? '0' : null);
    if (no === null || seen.has(no)) continue;
    seen.add(no);
    usable.push({ ...p, no, url: p.url.startsWith('//') ? `https:${p.url}` : p.url });
  }
  const picked = usable.slice(0, 10);
  for (const place of WANTED) {
    if (picked.length >= max) break;
    const next = usable.find((p) => p.place === place && !picked.includes(p));
    if (next) picked.push(next);
  }
  for (const p of usable) {
    if (picked.length >= max) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

/* ---------- 車体色 ---------- */

const CLASSES = [
  ['black', /ブルーブラック/, '#141826'],
  ['yellow', /イエロー|黄|レモン|ジョン/, '#e8b800'],
  ['maroon', /マルーン|ボルドー|ワイン|バーガンディ|プレミアムディープマルーン/, '#5a1f28'],
  ['red', /レッド|赤|ルージュ/, '#c8141e'],
  ['orange', /オレンジ/, '#e0641e'],
  ['purple', /パープル|紫|バイオレット/, '#4a3a78'],
  ['green', /グリーン|緑/, '#1f5a3c'],
  ['lightblue', /ライトブルー|水色|スカイブルー|クリスタルブルー/, '#7fb2d0'],
  ['blue', /ブルー|青|マリン|ネイビー|紺/, '#1c3f9c'],
  ['black', /ブラック|黒/, '#17181a'],
  ['gray', /グレー|グレイ|ガン|マシーン|チタン|スチール/, '#54575b'],
  ['silver', /シルバー|銀/, '#b4b7ba'],
  ['white', /ホワイト|白|パール/, '#f1f1ee'],
  ['brown', /ブラウン|茶|ブロンズ/, '#5e4632'],
  ['beige', /ベージュ|ゴールド|金/, '#b7a283'],
  ['pink', /ピンク/, '#d86a8c'],
];
export function paintClass(name) {
  const s = (name ?? '').normalize('NFKC');
  const hits = CLASSES.map(([key, re, hex]) => ({ key, hex, at: s.search(re) })).filter((c) => c.at >= 0);
  if (!hits.length) return null;
  return hits.sort((a, b) => a.at - b.at)[0];
}

const DEEP = /摩周|ディープバイオレット|ミッドナイト|ダークブルー|ネイビー|紺/;

const HUES = { yellow: [38, 62], maroon: [325, 372], red: [340, 372], orange: [12, 36], purple: [240, 310], green: [85, 175], lightblue: [185, 225], blue: [200, 255], pink: [310, 350] };

/** 写真のボディ中央（全車ほぼ同じ構図）を小さく読み込む */
async function bodyPixels(file) {
  const { data, info } = await sharp(file).resize(200, 150, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let y = 52; y < 104; y++) for (let x = 24; x < 180; x++) {
    const i = (y * info.width + x) * info.channels;
    px.push([data[i], data[i + 1], data[i + 2]]);
  }
  return px;
}

/**
 * 車体色を { tone: 絞り込み用の系統, paint: 表示用の色 } にする。
 * 有彩色は、表記の系統に色相が合う画素の中央付近を平均して実際の塗装色に寄せる。
 * 表記から系統が分からない色名（ハイテックツートンなど）は明るさだけで判断する。
 */
export async function readPaint(file, name) {
  const cls = paintClass(name);
  try {
    const px = await bodyPixels(file);
    const lum = px.map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b).sort((a, b) => a - b);
    const at = (q) => lum[Math.floor(lum.length * q)];
    if (!cls) {
      const key = at(0.7) > 200 ? 'white' : at(0.7) > 130 ? 'silver' : at(0.7) > 70 ? 'gray' : 'black';
      return { tone: key, paint: CLASSES.findLast(([k]) => k === key)[2] };
    }
    // 同じ「シルバー」「グレー」でも濃さがかなり違うので、写真の暗い側の明るさで分ける
    if (cls.key === 'silver' && at(0.3) < 100) return { tone: 'gray', paint: '#6d7175' };
    if (cls.key === 'gray' && at(0.3) > 140) return { tone: 'gray', paint: '#8f9297' };
    const range = HUES[cls.key];
    if (!range) return { tone: cls.key, paint: cls.hex };
    // 濃紺や濃紫は写真ではほぼ黒に見えるので、系統色を沈めて使う
    if (DEEP.test(name)) return { tone: cls.key, paint: toHex(fromHex(cls.hex).map((v) => v * 0.42 + 8)) };
    const hit = [];
    for (const [r, g, b] of px) {
      const max = Math.max(r, g, b); const d = max - Math.min(r, g, b);
      if (max < 60 || d / max < 0.3) continue;
      let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
      if ((h >= range[0] && h <= range[1]) || (h + 360 >= range[0] && h + 360 <= range[1])) hit.push([r, g, b, cls.key === 'lightblue' ? max : max * (d / max) ** 1.5]);
    }
    if (hit.length < 400) return { tone: cls.key, paint: cls.hex };
    // 空の映り込みで白っぽくなった画素を避け、明るくて鮮やかな側を平均する
    hit.sort((a, b) => a[3] - b[3]);
    const mid = hit.slice(Math.floor(hit.length * 0.6), Math.floor(hit.length * 0.9));
    return { tone: cls.key, paint: toHex([0, 1, 2].map((k) => mid.reduce((sum, p) => sum + p[k], 0) / mid.length)) };
  } catch {
    return { tone: cls?.key ?? 'silver', paint: cls?.hex ?? '#b4b7ba' };
  }
}

const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const fromHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
