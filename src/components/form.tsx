'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Option } from '@/lib/form-options';
import { SHOP } from '@/lib/shop';

/** 送信と、送信中・失敗・完了の状態。入力は失敗しても消えない */
export function useSubmit(url: string) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const opened = useRef(0);
  const top = useRef<HTMLDivElement>(null);

  // 表示から送信までが短すぎる送信はボットとして扱うため、開いた時刻を覚えておく
  useEffect(() => {
    opened.current = Date.now();
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    setError('');
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data), agreed: data.get('agreed') === 'on', form_load_time: opened.current }),
      });
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(body?.error ?? '');
      setState('done');
      top.current?.scrollIntoView({ block: 'start' });
    } catch (err) {
      const message = err instanceof Error && err.message && err.name === 'Error' ? err.message : '';
      setError(message || `送信できませんでした。お手数ですが ${SHOP.tel} へお電話ください。`);
      setState('idle');
    }
  };

  return { state, error, submit, top };
}

export function Field({ label, hint, optional, full, children }: { label: string; hint?: string; optional?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <label className={full ? 'field full' : 'field'}>
      <span>{label}{(optional || hint) && <em>{optional ? '任意' : hint}</em>}</span>
      {children}
    </label>
  );
}

export function Select({ name, options, value }: { name: string; options: Option[]; value?: string }) {
  return (
    <select name={name} required defaultValue={value ?? ''}>
      <option value="" disabled>選んでください</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/** 人には見えない欄。値が入っていたらボットとみなす */
export function Trap() {
  return (
    <div className="trap" aria-hidden="true">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      <input type="text" name="phone_confirm" tabIndex={-1} autoComplete="off" />
      <input type="text" name="comment" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function Send({ sending, error, children }: { sending: boolean; error: string; children: ReactNode }) {
  return (
    <div>
      <p className="form-error" role="alert" hidden={!error} style={{ marginBottom: 18 }}>{error}</p>
      <button type="submit" className="btn solid" disabled={sending}>{sending ? '送信しています…' : children}</button>
    </div>
  );
}
