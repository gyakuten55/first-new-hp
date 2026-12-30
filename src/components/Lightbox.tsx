'use client';

import { useCallback, useEffect, useRef } from 'react';

export interface BoxPhoto { src: string; alt: string; text?: string }

/** 写真の拡大表示。矢印キーと左右のスワイプでも送れる */
export function Lightbox({ photos, at, onMove, onClose }: {
  photos: BoxPhoto[]; at: number | null; onMove: (i: number) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const open = at !== null;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    document.documentElement.classList.toggle('locked', open);
    return () => document.documentElement.classList.remove('locked');
  }, [open]);

  const step = useCallback((d: number) => at !== null && onMove((at + d + photos.length) % photos.length), [at, onMove, photos.length]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, step]);

  const photo = at === null ? null : photos[at];

  return (
    <dialog ref={ref} className="box" aria-label="写真の拡大表示" onClose={onClose}>
      {photo && (
        <div
          className="box-in"
          onPointerDown={(e) => { start.current = e.clientX; }}
          onPointerUp={(e) => {
            const d = start.current === null ? 0 : e.clientX - start.current;
            start.current = null;
            if (Math.abs(d) > 60) step(d < 0 ? 1 : -1);
          }}
        >
          <img src={photo.src} alt={photo.alt} draggable={false} />
          <div className="box-bar">
            <p>{at! + 1}/{photos.length}{photo.text && `　${photo.text}`}</p>
            <button type="button" onClick={() => step(-1)}>前へ</button>
            <button type="button" onClick={() => step(1)}>次へ</button>
            <button type="button" onClick={onClose}>閉じる</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
