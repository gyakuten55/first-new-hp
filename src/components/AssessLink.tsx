'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';

/** 無料買取査定への入口。ブログの記事では買取のページへ移らず、記事の下にあるフォームへ送る */
export function AssessLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const stay = (e: MouseEvent) => {
    const form = document.querySelector('.article ~ #form');
    if (!form || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    form.scrollIntoView();
  };
  return <Link className={className} href="/kaitori#form" onClick={stay}>{children}</Link>;
}
