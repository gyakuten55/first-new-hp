'use client';

import { useCallback, useState } from 'react';
import type { PostLite } from '@/lib/post';
import { Entry } from './Entry';
import { UrlQuery } from './UrlQuery';

/** 記事の一覧とカテゴリの切り替え。選んだカテゴリは URL に残す */
export function Entries({ posts }: { posts: PostLite[] }) {
  const [picked, setPicked] = useState('');
  const read = useCallback((params: URLSearchParams) => setPicked(params.get('category') ?? ''), []);
  const pick = (id: string) => {
    window.history.replaceState(null, '', id ? `/blog?category=${encodeURIComponent(id)}` : '/blog');
    setPicked(id);
  };
  const names = new Map(posts.flatMap((p) => (p.category ? [[p.category.id, p.category.name] as const] : [])));
  const now = names.has(picked) ? picked : '';
  const inside = (id: string) => (id ? posts.filter((p) => p.category?.id === id) : posts);

  return (
    <div className="wrap sec">
      <UrlQuery onChange={read} />
      <div className="makers" role="group" aria-label="カテゴリ">
        {[['', 'すべて'], ...names].map(([id, name]) => (
          <button key={id} type="button" aria-pressed={now === id} onClick={() => pick(id)}>{name}<small>{inside(id).length}</small></button>
        ))}
      </div>
      <div className="entries">{inside(now).map((p, i) => <Entry key={p.id} post={p} lead={i === 0} />)}</div>
    </div>
  );
}
