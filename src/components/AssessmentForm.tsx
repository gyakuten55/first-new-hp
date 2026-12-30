'use client';

import { MANUFACTURERS, MILEAGES, SELLING_TIMES, YEARS } from '@/lib/form-options';
import { SHOP } from '@/lib/shop';
import { Field, Select, Send, Trap, useSubmit } from './form';

const DESTINATIONS = ['まだ決めていない', '他社の査定も受けている', 'ディーラーで下取り予定', 'ファーストに決めている'].map((v) => ({ value: v, label: v }));

export function AssessmentForm() {
  const { state, error, submit, top } = useSubmit('/api/assessment');

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }}>
      {state === 'done' ? (
        <div className="form-done" role="status">
          <h3>お申し込みを受け付けました</h3>
          <p style={{ marginTop: 12 }}>担当者からご連絡します。お急ぎのときは {SHOP.tel}（{SHOP.hours}、{SHOP.closed}定休）へお電話ください。</p>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <Trap />
          <fieldset>
            <legend>お車について</legend>
            <Field label="メーカー"><Select name="manufacturer" options={MANUFACTURERS} /></Field>
            <Field label="車種・グレード" hint="例：シルビア S15 オーテック"><input name="model" required maxLength={100} /></Field>
            <Field label="年式"><Select name="year" options={YEARS} /></Field>
            <Field label="走行距離"><Select name="mileage" options={MILEAGES} /></Field>
            <Field label="いつごろ売りたいか"><Select name="sellingTime" options={SELLING_TIMES} /></Field>
            <Field label="いま検討している売却先"><Select name="sellingDestination" options={DESTINATIONS} /></Field>
            <Field label="車の状態やパーツ" optional full><textarea name="remarks" maxLength={2000} rows={4} placeholder="車検の残り、修復歴、社外パーツ、気になる不具合など" /></Field>
          </fieldset>
          <fieldset>
            <legend>ご連絡先</legend>
            <Field label="お名前"><input name="name" required autoComplete="name" maxLength={100} /></Field>
            <Field label="電話番号"><input name="phone" type="tel" required autoComplete="tel" inputMode="tel" /></Field>
            <Field label="メールアドレス" full><input name="email" type="email" required autoComplete="email" /></Field>
          </fieldset>
          <Send sending={state === 'sending'} error={error}>無料査定を申し込む</Send>
          <p className="note">ご入力いただいた情報は査定のご連絡にのみ使用します。<a href="/privacy-policy">プライバシーポリシー</a></p>
        </form>
      )}
    </div>
  );
}
