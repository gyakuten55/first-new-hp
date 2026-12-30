'use client';

import { useState } from 'react';
import { HANDOVERS, handover } from '@/lib/store';
import { Handover } from './Handover';
import { Lightbox } from './Lightbox';

const STEP = 20;
/** 大きく見せる写真。お客様のナンバーやお子さんが大きく写らないよう、店のプレートが付いた写真から選んである */
const BIG = [142, 134, 133, 132, 126, 122, 117, 115, 110, 106, 105, 104, 89, 81, 80, 73, 66, 55, 48, 46, 45, 44, 36, 30, 25, 21, 14, 3];
/* 1 番は積載車の写真で納車写真ではないので、2 番から並べる。10 枚ごとに 2 枚を大きくする */
const isBig = (i: number) => (i % 10 === 0 || i % 10 === 7) && i < BIG.length * 5;
const rest = Array.from({ length: HANDOVERS - 1 }, (_, i) => HANDOVERS - i).filter((n) => !BIG.includes(n));
const NOS = Array.from({ length: HANDOVERS - 1 }, (_, i) => {
  const before = Math.floor(i / 10) * 2 + (i % 10 > 7 ? 2 : i % 10 > 0 ? 1 : 0); // この位置より前にある大きい写真の数
  return isBig(i) ? BIG[before] : rest[i - Math.min(before, BIG.length)];
});

export function HandoverPhotos() {
  const [at, setAt] = useState<number | null>(null);
  const [shown, setShown] = useState(STEP);
  const list = NOS.slice(0, shown);
  return (
    <>
      <div className="mosaic">
        {list.map((n, i) => (
          <button key={n} type="button" data-big={isBig(i)} onClick={() => setAt(i)} aria-label={`納車写真${i + 1}を拡大`}>
            <Handover n={n} big={isBig(i)} eager={i < 5} />
          </button>
        ))}
      </div>
      {shown < NOS.length && (
        <p className="photos-more"><button type="button" className="btn soft" onClick={() => setShown(shown + STEP)}>もっと見る（残り{NOS.length - shown}枚）</button></p>
      )}
      <Lightbox photos={NOS.map((n) => ({ src: handover(n, false), alt: '納車したお客様と車' }))} at={at} onMove={setAt} onClose={() => setAt(null)} />
    </>
  );
}
