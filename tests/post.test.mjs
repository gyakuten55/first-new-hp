import test from 'node:test';
import assert from 'node:assert/strict';
import { day, withToc } from '../src/lib/post.ts';

test('日付は日本時間で出す', () => {
  assert.equal(day('2026-12-27T14:59:59.000Z'), '2026.12.27');
  assert.equal(day('2026-12-27T15:00:00.000Z'), '2026.12.28');
});

test('大見出しだけで目次を作り、id があればそのまま使う', () => {
  const { body, toc } = withToc('<h2 id="h5ca">車検<strong>切れ</strong></h2><h3 id="x">小見出し</h3><h2 style="text-align: center">A&amp;B</h2>');
  assert.deepEqual(toc, [{ id: 'h5ca', text: '車検切れ' }, { id: 's2', text: 'A&B' }]);
  assert.equal(body, '<h2 id="h5ca">車検<strong>切れ</strong></h2><h3 id="x">小見出し</h3><h2 id="s2" style="text-align: center">A&amp;B</h2>');
});

test('空の見出しは目次に入れない', () => {
  const html = '<p>本文</p><h2 id="a"><br></h2>';
  assert.deepEqual(withToc(html), { body: html, toc: [] });
});
