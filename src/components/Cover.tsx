'use client';

import { useRef } from 'react';
import { Img } from './Img';
import { usePassed } from './usePassed';

/** 下層ページの最初の画面。写真の上にヘッダーを重ね、見出しは下端の白い面に置く */
export function Cover({ title, photo, focus, cta, children }: {
  title: string; photo: Pick<React.ComponentProps<typeof Img>, 'name' | 'widths' | 'ratio' | 'alt'>; focus?: string; cta?: boolean; children?: React.ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const passed = usePassed(section, foot);
  return (
    <section className="cover" data-cover={cta ? 'cta' : 'plain'} data-passed={passed} ref={section}>
      <Img {...photo} sizes="100vw" eager style={{ objectPosition: focus }} />
      <div className="dock" ref={foot}>
        <div className="dock-title"><h1>{title}</h1></div>
        {children}
      </div>
    </section>
  );
}
