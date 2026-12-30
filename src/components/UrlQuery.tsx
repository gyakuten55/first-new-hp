'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

/**
 * URL の ?… を読んで渡すだけの部品。
 * useSearchParams を使う部品は、読み込みの途中で中身ごと差し替わる。一覧やフォームで直接使うと、
 * 差し替わる前に押したボタンや打った文字が消えるので、ここに閉じ込めている。
 */
export function UrlQuery({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  return <Suspense fallback={null}><Reader onChange={onChange} /></Suspense>;
}

function Reader({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const url = useSearchParams().toString();
  useEffect(() => onChange(new URLSearchParams(window.location.search)), [url, onChange]);
  return null;
}
