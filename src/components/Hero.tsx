'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { HeroCar } from '@/lib/hero';
import { usePassed } from './usePassed';

const STAY = 6500;
const src = (id: string, w: number) => `/img/hero/${id}-${w}.webp`;

/**
 * どのページにも出す最初の画面。左下の白い面に、トップは入口のボタン、他のページは英語のページ名を置く。
 * jp は同じページ名の日本語。画面には出さず、読み上げと検索のために入れる
 */
export function Hero({ cars, title, jp, children }: { cars: HeroCar[]; title?: string; jp?: string; children?: React.ReactNode }) {
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(1);
  const [run, setRun] = useState(false);
  const letters = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const passed = usePassed(section, foot);

  // 1 枚目を出し終えてから残りを読み込み、そのあとで動かし始める
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => {
      setReady(cars.length);
      setRun(!still);
    }, 1200);
    return () => clearTimeout(t);
  }, [cars.length]);

  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => {
      if (!document.hidden) setNow((n) => (n + 1) % cars.length);
    }, STAY);
    return () => clearTimeout(t);
  }, [run, now, cars.length]);

  // 壁の文字と車の距離を、ポインターの動きでわずかに見せる
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let id = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // 指で触ったときは、ずれたまま戻らなくなる
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => {
        const x = (window.innerWidth / 2 - e.clientX) * 0.018;
        letters.current?.style.setProperty('--shift', `${x.toFixed(1)}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  const pick = (i: number) => {
    setReady(cars.length);
    setRun(false);
    setNow(i);
  };

  return (
    <section className="hero on-dark" data-cover={children ? 'cta' : 'plain'} data-run={run} data-passed={passed} ref={section}>
      <div className="hero-stage" ref={letters}>
        {cars.slice(0, ready).map((c, i) => (
          <div key={c.id} className="hero-slide" data-on={i === now} aria-hidden={i !== now}>
            <img
              src={src(c.id, 2000)}
              srcSet={`${src(c.id, 1100)} 1100w, ${src(c.id, 2000)} 2000w`}
              sizes="(max-width: 860px) 118vw, 100vw"
              width={2000}
              height={1500}
              alt={c.name}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
            <div
              className="hero-code"
              aria-hidden="true"
              style={{
                '--paint': c.paint,
                '--em': c.em[0],
                '--em-s': c.em[1],
                '--mask': `url(/img/hero/${c.id}-mask.webp)`,
              } as CSSProperties}
            >
              <span>{c.code}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="hero-foot" ref={foot}>
        {title ? (
          <div className="hero-page">
            <h1><span lang="en">{title}</span><span className="vh">（{jp}）</span></h1>
            {children}
          </div>
        ) : (
          <nav className="hero-nav" aria-label="在庫車と買取">{children}</nav>
        )}
        <div className="hero-tabs">
          {cars.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className="hero-tab"
              aria-pressed={i === now}
              aria-label={`${c.name}を表示`}
              onClick={() => pick(i)}
            />
          ))}
          <button type="button" className="hero-pause" aria-label={run ? '自動で切り替えるのを止める' : '自動で切り替える'} onClick={() => { setReady(cars.length); setRun(!run); }}>
            <svg viewBox="0 0 10 12" aria-hidden="true"><path d={run ? 'M0 0h3v12H0zM7 0h3v12H7z' : 'M0 0l10 6-10 6z'} /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
