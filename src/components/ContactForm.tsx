'use client';

import { useCallback, useRef, useState } from 'react';
import type { CarLite } from '@/lib/lite';
import { INQUIRY_TYPES } from '@/lib/form-options';
import { Field, Select, Send, Trap, useSubmit } from './form';
import { UrlQuery } from './UrlQuery';

export function ContactForm({ cars }: { cars: CarLite[] }) {
  const { state, error, submit, top } = useSubmit('/api/contact');
  const [car, setCar] = useState<CarLite>();
  const form = useRef<HTMLFormElement>(null);

  // 車のページから来たときは、その車のことを先に書いておく。すでに入力があれば触らない
  const read = useCallback((params: URLSearchParams) => {
    const from = cars.find((c) => c.id === params.get('car'));
    setCar(from);
    if (!from || !form.current) return;
    const message = form.current.elements.namedItem('message') as HTMLTextAreaElement;
    const type = form.current.elements.namedItem('inquiryType') as HTMLSelectElement;
    if (!message.value) message.value = `${from.maker} ${from.model} ${from.grade}（${from.year}年、${from.price === null ? '応談' : `${from.priceText}万円`}、掲載番号 ${from.id}）について\n\n`;
    if (!type.value) type.value = 'purchase';
  }, [cars]);

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }}>
      <UrlQuery onChange={read} />
      {state === 'done' ? (
        <div className="form-done" role="status">
          <h2>お問い合わせを受け付けました</h2>
          <p style={{ marginTop: 12 }}>確認のメールをお送りしました。担当者からあらためてご連絡します。</p>
        </div>
      ) : (
        <form className="form" onSubmit={submit} ref={form}>
          <Trap />
          {car && (
            <div className="about-car" style={{ margin: 0 }}>
              <img src={car.photo} alt="" width={800} height={600} />
              <p><b>{car.maker} {car.model}</b><br />{car.grade}　{car.year}年<br />この車についてのお問い合わせ</p>
            </div>
          )}
          <fieldset>
            <legend className="vh">お問い合わせ内容</legend>
            <Field label="お名前"><input name="name" required autoComplete="name" maxLength={100} /></Field>
            <Field label="電話番号"><input name="phone" type="tel" required autoComplete="tel" inputMode="tel" /></Field>
            <Field label="メールアドレス"><input name="email" type="email" required autoComplete="email" /></Field>
            <Field label="ご用件"><Select name="inquiryType" options={INQUIRY_TYPES} /></Field>
            <Field label="内容" full>
              <textarea name="message" required maxLength={3000} rows={7} placeholder="見に行きたい日、ローンの相談、車の状態で知りたいことなど" />
            </Field>
          </fieldset>
          <label className="agree"><input type="checkbox" name="agreed" required /><span><a href="/privacy-policy" target="_blank">プライバシーポリシー</a>に同意します</span></label>
          <Send sending={state === 'sending'} error={error}>送信する</Send>
        </form>
      )}
    </div>
  );
}
