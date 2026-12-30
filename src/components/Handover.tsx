import { handover } from '@/lib/store';

/** 納車写真 1 枚。幅ちがいの 3 サイズから、表示の大きさに合うものを選ばせる */
export function Handover({ n, big, eager, alt = '' }: { n: number; big: boolean; eager?: boolean; alt?: string }) {
  return (
    <img
      src={handover(n)}
      srcSet={`${handover(n)} 400w, /img/customers/${n}-m.webp 800w, ${handover(n, false)} 1280w`}
      sizes={big ? '(max-width: 860px) 100vw, 50vw' : '(max-width: 860px) 50vw, 25vw'}
      alt={alt}
      width={1280}
      height={960}
      loading={eager ? undefined : 'lazy'}
      decoding="async"
    />
  );
}
