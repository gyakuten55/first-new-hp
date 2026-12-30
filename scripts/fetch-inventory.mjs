/**
 * カーセンサーの店舗ページから在庫車を取り込み、
 *   src/data/inventory.json … 車両データ
 *   src/data/shop.json      … クチコミの点数と件数
 *   public/cars/<id>/       … 写真（WebP・2サイズ）
 * を更新する。GitHub Actions から毎日実行される。
 *
 * 途中で様子がおかしいとき（0台・台数の不一致・詳細が大量に読めない）は、
 * 何も書き込まずに異常終了する。間違った在庫を公開するより、昨日のままの方がよい。
 */
import * as cheerio from 'cheerio';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  cleanText, extractModelAndGrade, guessMaker, parsePrice, pickPhotos, readPaint, shortInspection,
} from './lib/parse.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://www.carsensor.net';
const SHOP_URL = `${ORIGIN}/shop/chiba/303974001/`;
const LIST_URL = `${SHOP_URL}stocklist/`;
const DATA_FILE = path.join(ROOT, 'src/data/inventory.json');
const SHOP_FILE = path.join(ROOT, 'src/data/shop.json');
const PHOTO_DIR = path.join(ROOT, 'public/cars');

const MAX_LIST_PAGES = 20;
const MAX_PHOTOS = 16;
const CAR_CONCURRENCY = 3;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, { allow404 = false } = {}) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await sleep(800 * attempt);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Referer: `${ORIGIN}/`, 'Accept-Language': 'ja' },
        signal: AbortSignal.timeout(25000),
      });
      if (res.status === 404 && allow404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`${url}: ${lastError?.message}`);
}

/** 一覧は 1 ページ 30 台まで。2 ページ目以降も順に見て、表示台数と突き合わせる */
async function fetchList() {
  const seen = new Map();
  let expected = null;
  for (let page = 1; page <= MAX_LIST_PAGES; page++) {
    const res = await get(page === 1 ? LIST_URL : `${LIST_URL}?PAGE=${page}`, { allow404: page > 1 });
    if (!res) break;
    const $ = cheerio.load(await res.text());
    if (page === 1) {
      const m = $('.resultBar__result').first().text().replace(/,/g, '').match(/(\d+)\s*台/);
      if (m) expected = Number(m[1]);
    }
    let added = 0;
    $('.cassetteMain, .caset01d_box, .l-cassetteCarNew, .js_stock_list_cassette').each((_, el) => {
      const $el = $(el);
      const href = $el.find('a[href*="/usedcar/detail/"]').first().attr('href');
      const id = href?.match(/\/detail\/([A-Z0-9]+)\//)?.[1];
      if (!id || seen.has(id)) return;
      const name = cleanText($el.find('.cassetteMain__title, .caset01d_boxttl h3').first().text() || $el.find('h3').first().text());
      const yearText = $el.find('.specWrap__box').filter((_, b) => $(b).text().includes('年式')).text();
      const kmText = $el.find('.specWrap__box').filter((_, b) => $(b).text().includes('走行距離')).text();
      seen.set(id, {
        id,
        name,
        listMaker: cleanText($el.find('.cassetteMain__brand, .cassetteMain__carInfoContainer > p').first().text()).normalize('NFKC'),
        total: parsePrice($el.find('.totalPrice__price, .totalPrice').first().text()),
        base: parsePrice($el.find('.basePrice__price, .basePrice').first().text()),
        year: yearText.match(/(19|20)\d{2}/)?.[0] ?? '',
        km: kmText.match(/(\d+(?:\.\d+)?)\s*万km/)?.[1] ?? '',
      });
      added++;
    });
    console.log(`一覧 ${page} ページ目: ${added} 台`);
    if (added === 0 || !$('.pager__btn__next, a[href*="PAGE="]').length) break;
    await sleep(300);
  }
  return { list: [...seen.values()], expected };
}

/** 詳細ページの表（th/td）を「見出し → 値」にまとめる。同じ見出しは先に出たものを優先 */
function readTables($) {
  const map = {};
  $('table th').each((_, th) => {
    const key = cleanText($(th).text());
    const td = $(th).next('td');
    if (!key || !td.length || key in map) return;
    map[key] = cleanText(td.text());
  });
  return map;
}

async function savePhoto(url, dir, no, isMain) {
  const big = path.join(dir, `${no}.webp`);
  const small = path.join(dir, `${no}-s.webp`);
  // 取得済みは落とし直さない。毎日取り直すと同じ写真が git の履歴に積み上がる
  if (existsSync(big) && existsSync(small)) return false;
  const buf = Buffer.from(await (await get(url)).arrayBuffer());
  const img = sharp(buf).rotate();
  const { width = 0 } = await img.metadata();
  if (width < 200) throw new Error('写真が小さすぎます');
  await fs.mkdir(dir, { recursive: true });
  await img.clone().resize({ width: isMain ? 1920 : 1280, withoutEnlargement: true }).webp({ quality: isMain ? 80 : 74 }).toFile(big);
  await img.clone().resize({ width: isMain ? 800 : 360, withoutEnlargement: true }).webp({ quality: isMain ? 76 : 66 }).toFile(small);
  return true;
}

async function fetchCar(item, previous, today) {
  const url = `${ORIGIN}/usedcar/detail/${item.id}/index.html`;
  const $ = cheerio.load(await (await get(url)).text());
  const t = readTables($);

  const { model, grade } = extractModelAndGrade(item.name);
  const photos = pickPhotos(
    $('a[data-photohq]').map((_, a) => ({
      url: $(a).attr('data-photohq'),
      plan: $(a).attr('data-title') ?? '',
      place: $(a).attr('data-categoryname') ?? '',
      caption: cleanText($(a).attr('data-caption') ?? ''),
    })).get(),
    MAX_PHOTOS,
  );
  const dir = path.join(PHOTO_DIR, item.id);
  // 取得元が 1 枚ずつ縮小して返すため時間がかかる。3 枚ずつ並行して取る
  const slots = new Array(photos.length);
  let fresh = 0;
  for (let i = 0; i < photos.length; i += 3) {
    await Promise.all(photos.slice(i, i + 3).map(async (p, k) => {
      try {
        if (await savePhoto(p.url, dir, p.no, i + k === 0)) fresh++;
        slots[i + k] = { no: p.no, place: p.place, caption: p.caption };
      } catch (err) {
        console.warn(`  ${item.id} 写真 ${p.no}: ${err.message}`);
      }
    }));
  }
  const saved = slots.filter(Boolean);

  const color = t['色'] ?? '';
  const mainPhoto = saved[0] && path.join(dir, `${saved[0].no}-s.webp`);
  const equipment = [...new Set($('.equipmentList__item--active').map((_, li) => cleanText($(li).text())).get())].filter(Boolean);
  const size = (Object.entries(t).find(([k]) => k.startsWith('車体寸法'))?.[1] ?? '').match(/\d{4}×\d{4}×\d{4}/)?.[0] ?? '';
  const weights = (t['車両重量'] ?? '').match(/(\d{3,4}|－)\/(\d{3,4}|－)\/(\d{3,4}|－)/)?.slice(1) ?? [];
  const manual = /MT/.test(t['ミッション'] ?? '');
  const weight = (manual ? weights[1] : weights[0]) ?? '';
  const drive = (t['駆動方式'] === '4WD' ? '4WD' : '') ||
    ($('th:contains("駆動方式")').map((_, th) => $(th).next('td').text()).get().join(' ').match(/\((FR|FF|MR|RR)\)/)?.[1] ?? t['駆動方式'] ?? '');

  return {
    car: {
      id: item.id,
      name: item.name,
      maker: guessMaker(item.listMaker, model, $('title').text()),
      model,
      grade,
      price: { total: item.total, base: item.base },
      year: item.year || (t['年式(初度登録年)'] ?? '').match(/(19|20)\d{2}/)?.[0] || '',
      era: (t['年式(初度登録年)'] ?? '').match(/\(([^)]+)\)/)?.[1] ?? '',
      km: item.km || (t['走行距離'] ?? '').match(/(\d+(?:\.\d+)?)\s*万km/)?.[1] || '',
      mission: (t['ミッション'] ?? '').replace('フロア', '').replace('－', ''),
      drive: drive.replace('－', ''),
      cc: (t['排気量'] ?? '').match(/\d+/)?.[0] ?? '',
      color: color === '－' ? '' : color,
      ...(await readPaint(mainPhoto ?? '', color)),
      repaired: t['修復歴'] ?? '',
      inspection: shortInspection(t['車検'] ?? ''),
      inspectionNote: (t['車検'] ?? '').startsWith('車検残') ? t['車検'].match(/（購入時に新規取得）(.+?)(?:車検整備付|$)/)?.[1] ?? '' : '',
      warranty: (t['保証'] ?? '').replace(/詳しい保証内容を問い合わせる$/, '').trim(),
      records: /[◯○〇]/.test(t['定期点検記録簿'] ?? ''),
      seats: (t['乗車定員'] ?? '').match(/\d+/)?.[0] ?? '',
      size,
      weight: /\d/.test(weight) ? weight : '',
      equipment,
      photos: saved,
      url,
      since: previous?.since ?? today,
    },
    fresh,
  };
}

async function fetchShop() {
  try {
    const text = cleanText(cheerio.load(await (await get(SHOP_URL)).text())('body').text());
    const rating = text.match(/総合評価[：:]\s*(\d\.\d)\s*点/)?.[1];
    const reviews = text.match(/投稿数\s*(\d+)\s*件/)?.[1];
    if (!rating || !reviews) throw new Error('点数を読み取れませんでした');
    return { rating, reviews: Number(reviews) };
  } catch (err) {
    console.warn(`クチコミは更新しません: ${err.message}`);
    return null;
  }
}

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return fallback; }
}

async function main() {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const previous = new Map((await readJson(DATA_FILE, { cars: [] })).cars.map((c) => [c.id, c]));

  const { list, expected } = await fetchList();
  if (!list.length) throw new Error('在庫が 1 台も読み取れませんでした（ページの作りが変わった可能性）');
  if (expected === null) throw new Error('掲載台数の表示を読み取れませんでした');
  if (list.length !== expected) throw new Error(`掲載 ${expected} 台に対して ${list.length} 台しか読み取れませんでした`);

  const cars = new Array(list.length);
  const queue = list.map((item, i) => [i, item]);
  const failed = [];
  let fresh = 0;
  await Promise.all(Array.from({ length: CAR_CONCURRENCY }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [i, item] = job;
      try {
        const r = await fetchCar(item, previous.get(item.id), today);
        if (!r.car.photos.length) throw new Error('写真がありません');
        cars[i] = r.car;
        fresh += r.fresh;
        console.log(`${r.car.maker} ${r.car.model} ${r.car.grade} / ${r.car.mission} / ${r.car.color} ${r.car.paint} / 写真 ${r.car.photos.length}（新規 ${r.fresh}）`);
      } catch (err) {
        failed.push(item.id);
        // 前回のデータがあれば、価格だけ一覧の最新にして使い続ける
        const old = previous.get(item.id);
        if (old) cars[i] = { ...old, price: { total: item.total, base: item.base } };
        console.warn(`詳細を読めませんでした ${item.id}: ${err.message}`);
      }
      await sleep(250);
    }
  }));
  if (failed.length > Math.max(3, list.length * 0.1)) throw new Error(`${failed.length} 台の詳細が読めませんでした`);

  const result = cars.filter(Boolean);
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify({ updated: today, cars: result }, null, 1)}\n`);
  const shop = await fetchShop();
  if (shop) await fs.writeFile(SHOP_FILE, `${JSON.stringify({ ...shop, checked: today }, null, 1)}\n`);

  // 売れた車・使わなくなった写真を消す（放置するとリポジトリが太り続ける）
  const keep = new Map(result.map((c) => [c.id, new Set(['studio.webp', 'studio-s.webp', ...c.photos.flatMap((p) => [`${p.no}.webp`, `${p.no}-s.webp`])])]));
  let removed = 0;
  for (const dir of existsSync(PHOTO_DIR) ? await fs.readdir(PHOTO_DIR) : []) {
    const full = path.join(PHOTO_DIR, dir);
    if (!keep.has(dir)) { await fs.rm(full, { recursive: true, force: true }); removed++; continue; }
    for (const file of await fs.readdir(full)) if (!keep.get(dir).has(file)) await fs.rm(path.join(full, file));
  }
  console.log(`完了: ${result.length} 台 / 新しい写真 ${fresh} 枚 / 掲載終了 ${removed} 台`);
}

main().catch((err) => {
  console.error(`在庫の更新を中止しました: ${err.message}`);
  process.exitCode = 1;
});
