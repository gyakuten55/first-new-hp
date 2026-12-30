import { useEffect, useState, type RefObject } from 'react';

/**
 * 写真の下端に付いた白い面（foot）が上のヘッダーに届く前に true になる。
 * ヘッダーを白へ替える合図と、スマホ下の連絡バーを出す合図に使う（globals.css の [data-cover]）。
 */
export function usePassed(section: RefObject<HTMLElement | null>, foot: RefObject<HTMLElement | null>) {
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    const s = section.current;
    const f = foot.current;
    if (!s || !f) return;
    let seen: IntersectionObserver | undefined;
    const size = new ResizeObserver(() => {
      seen?.disconnect();
      const head = document.querySelector('.head')?.clientHeight ?? 0;
      seen = new IntersectionObserver(([e]) => setPassed(!e.isIntersecting), { rootMargin: `-${f.offsetHeight + head + 12}px 0px 0px 0px` });
      seen.observe(s);
    });
    size.observe(f);
    return () => { size.disconnect(); seen?.disconnect(); };
  }, [section, foot]);
  return passed;
}
