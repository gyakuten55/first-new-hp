'use client';

import { useState } from 'react';
import { HANDOVERS, handover } from '@/lib/store';
import { Lightbox } from './Lightbox';

/* 1 番は積載車の写真で納車写真ではないので、2 番から並べる */
const NOS = Array.from({ length: HANDOVERS - 1 }, (_, i) => HANDOVERS - i);
const STEP = 24;

export function HandoverPhotos() {
  const [at, setAt] = useState<number | null>(null);
  const [shown, setShown] = useState(STEP);
  return (
    <>
      <div className="photos">
        {NOS.slice(0, shown).map((n, i) => (
          <button key={n} type="button" onClick={() => setAt(i)} aria-label={`納車写真${i + 1}を拡大`}>
            <img src={handover(n)} alt="" width={400} height={300} loading={i > 7 ? 'lazy' : undefined} decoding="async" />
          </button>
        ))}
      </div>
      {shown < NOS.length && (
        <p className="photos-more"><button type="button" className="btn line" onClick={() => setShown(shown + STEP)}>もっと見る（残り{NOS.length - shown}枚）</button></p>
      )}
      <Lightbox photos={NOS.map((n) => ({ src: handover(n, false), alt: '納車したお客様と車' }))} at={at} onMove={setAt} onClose={() => setAt(null)} />
    </>
  );
}
