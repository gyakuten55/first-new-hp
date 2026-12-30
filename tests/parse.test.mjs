import test from 'node:test';
import assert from 'node:assert/strict';
import { extractModelAndGrade, guessMaker, paintClass, parsePrice, pickPhotos, shortInspection } from '../scripts/lib/parse.mjs';

test('価格は数字だけ、応談はそのまま、読めなければ空にする', () => {
  assert.equal(parsePrice('537.2 万円'), '537.2');
  assert.equal(parsePrice('1,205万円'), '1205');
  assert.equal(parsePrice('応談'), '応談');
  assert.equal(parsePrice('---'), '');
});

test('掲載名から車名とグレードだけを取り出す', () => {
  assert.deepEqual(extractModelAndGrade('ロードスター 1.6 Vスペシャル RG車高調 ワタナベ15AW'), { model: 'ロードスター', grade: '1.6 Vスペシャル' });
  assert.deepEqual(extractModelAndGrade('S2000'), { model: 'S2000', grade: '' });
});

test('メーカーは一覧の表記を優先し、なければ車名から補う', () => {
  assert.equal(guessMaker('マツダ', 'RX-7', ''), 'マツダ');
  assert.equal(guessMaker('', 'シルビア', ''), '日産');
});

test('車検の表記を短くする', () => {
  assert.equal(shortInspection('2028(R10)年5月'), '2028年5月まで');
  assert.match(shortInspection('車検整備付（購入時に新規取得）'), /新規取得/);
});

test('色名から系統を決める', () => {
  const key = (s) => paintClass(s)?.key;
  assert.equal(key('WRブルー・マイカ'), 'blue');
  assert.equal(key('チャンピオンシップホワイト'), 'white');
  assert.equal(key('プレミアムディープバイオレット・パール'), 'purple');
  assert.equal(key('ブルーブラック'), 'black');
  assert.equal(key('ルノー純正ジョンシリウスメタリック'), 'yellow');
  assert.equal(key('ハイテックツートン'), undefined);
});

test('写真は上限まで、先頭 10 枚に主要な場所を足して重複なく選ぶ', () => {
  const all = Array.from({ length: 40 }, (_, i) => ({ url: `//ccsrpcma.carsensor.net/x/U0_${i}_001.jpg`, place: i === 30 ? 'エンジンルーム' : '左斜前', plan: '' }));
  const picked = pickPhotos(all, 16);
  assert.equal(picked.length, 16);
  assert.equal(new Set(picked.map((p) => p.no)).size, 16);
  assert.ok(picked.some((p) => p.place === 'エンジンルーム'));
  assert.ok(picked[0].url.startsWith('https://'));
});
