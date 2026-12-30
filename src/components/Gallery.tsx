'use client';

import { useState } from 'react';
import { Lightbox, type BoxPhoto } from './Lightbox';

export function Gallery({ photos, name }: { photos: (BoxPhoto & { small: string })[]; name: string }) {
  const [at, setAt] = useState(0);
  const [box, setBox] = useState<number | null>(null);
  const now = photos[at];

  return (
    <div className="gal">
      <button type="button" className="gal-main" onClick={() => setBox(at)} aria-label={`${now.alt}を拡大`}>
        <img src={now.src} alt={now.alt} width={1920} height={1440} fetchPriority="high" />
      </button>
      <p className="gal-foot"><span>{at + 1} / {photos.length}</span><span>写真を押すと拡大します</span></p>
      <div className="gal-thumbs">
        {photos.map((p, i) => (
          <button key={p.src} type="button" aria-current={i === at} aria-label={`${name}の写真${i + 1}`} onClick={() => setAt(i)}>
            <img src={p.small} alt="" width={360} height={270} loading={i > 7 ? 'lazy' : undefined} />
          </button>
        ))}
      </div>
      <Lightbox photos={photos} at={box} onMove={(i) => { setBox(i); setAt(i); }} onClose={() => setBox(null)} />
    </div>
  );
}
