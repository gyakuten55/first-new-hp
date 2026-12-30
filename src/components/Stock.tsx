'use client';

import { useCallback, useState } from 'react';
import type { CarLite } from '@/lib/lite';
import { EMPTY, match, MISSIONS, PRICES, readQuery, search, SORTS, writeQuery, type Query } from '@/lib/filter';
import { SHOP, TEL_HREF } from '@/lib/shop';
import { CarItem } from './CarItem';
import { UrlQuery } from './UrlQuery';

type Tone = { key: string; label: string };

/** 在庫の一覧と絞り込み。条件は URL に残すので、戻っても共有しても同じ結果になる */
export function Stock({ cars, tones }: { cars: CarLite[]; tones: Tone[] }) {
  const [query, setQuery] = useState(EMPTY);
  const read = useCallback((params: URLSearchParams) => setQuery(readQuery(params)), []);
  // URL の反映は少し遅れて届く。待たずに切り替え、続けて押しても前の条件が消えないよう今の URL に足す
  const set = (next: Partial<Query>) => {
    const q = { ...readQuery(new URLSearchParams(window.location.search)), ...next };
    window.history.replaceState(null, '', `/inventory${writeQuery(q)}`);
    setQuery(q);
  };
  const list = search(cars, query);
  const active = Boolean(query.maker || query.price || query.mission || query.tone);
  const makers = [...new Set(cars.map((c) => c.maker))]
    .map((m) => ({ key: m, label: m, all: cars.filter((c) => c.maker === m).length }))
    .sort((a, b) => b.all - a.all);

  const pick = (name: keyof Query, title: string, options: { key: string; label: string }[]) => (
    <label>
      <span>{title}</span>
      <select value={query[name]} onChange={(e) => set({ [name]: e.target.value })}>
        <option value="">すべて</option>
        {options.map((o) => (
          <option key={o.key} value={o.key}>{o.label}（{cars.filter((c) => match(c, { ...query, [name]: o.key })).length}）</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="wrap sec">
      <UrlQuery onChange={read} />
      <div className="makers" role="group" aria-label="メーカー">
        {[{ key: '', label: 'すべて' }, ...makers].map((m) => (
          <button key={m.key} type="button" aria-pressed={query.maker === m.key} onClick={() => set({ maker: m.key })}>
            {m.label}<small>{cars.filter((c) => match(c, { ...query, maker: m.key })).length}</small>
          </button>
        ))}
      </div>
      <div className="filters" role="search" aria-label="在庫車の絞り込み">
        {pick('mission', 'ミッション', MISSIONS)}
        {pick('price', '支払総額', PRICES)}
        {pick('tone', '色', tones)}
        <label>
          <span>並べ替え</span>
          <select value={query.sort} onChange={(e) => set({ sort: e.target.value })}>
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
      </div>
      <div className="result">
        <p aria-live="polite">{list.length}台</p>
        {active && <button type="button" onClick={() => set({ ...EMPTY, sort: query.sort })}>条件を外す</button>}
      </div>
      {list.length ? (
        <div className="cars">{list.map((c, i) => <CarItem key={c.id} car={c} eager={i < 3} level="h2" />)}</div>
      ) : (
        <p>条件に合う掲載車はありません。未掲載の車もありますので、お電話（<a href={TEL_HREF}>{SHOP.tel}</a>）でお問い合わせください。</p>
      )}
    </div>
  );
}
