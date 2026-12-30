import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, readQuery, search, writeQuery } from '../src/lib/filter.ts';

const car = (id, o) => ({ id, maker: 'マツダ', price: 250, year: 1995, km: 8, manual: true, tone: 'red', since: '2026-12-01', ...o });
const cars = [
  car('a', { price: 199.9 }),
  car('b', { price: 200, maker: '日産', manual: false }),
  car('c', { price: null, year: 1971, km: null, since: '2026-12-20' }),
  car('d', { price: 705, tone: 'white' }),
];
const ids = (q) => search(cars, { ...EMPTY, ...q }).map((c) => c.id).join('');

test('価格帯の境目がどちらか一方にだけ入る', () => {
  assert.equal(ids({ price: '-200' }), 'a');
  assert.equal(ids({ price: '200-300' }), 'b');
  assert.equal(ids({ price: '400-' }), 'd');
});

test('条件は掛け合わせで効く', () => {
  assert.equal(ids({ maker: 'マツダ', mission: 'mt', tone: 'white' }), 'd');
  assert.equal(ids({ mission: 'at' }), 'b');
});

test('応談の車と走行不明の車は、安い順・少ない順の最後に来る', () => {
  assert.equal(ids({ sort: 'low' }), 'abdc');
  assert.equal(ids({ sort: 'km' }).at(-1), 'c');
  assert.equal(ids({})[0], 'c');
});

test('条件は URL と行き来できる', () => {
  const q = { ...EMPTY, maker: 'スバル', price: '400-', sort: 'low' };
  assert.deepEqual(readQuery(new URLSearchParams(writeQuery(q))), q);
  assert.equal(writeQuery(EMPTY), '');
});
