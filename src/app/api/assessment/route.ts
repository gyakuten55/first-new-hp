import { NextResponse } from 'next/server';
import { adminAddress, missingMailEnv, sendMail, SIGNATURE } from '@/lib/mail';
import { isEmail, isPhone, looksLikeSpam, readFormBody, str } from '@/lib/form-guard';
import { labelOf, MANUFACTURERS, MILEAGES, SELLING_TIMES, YEARS } from '@/lib/form-options';

const GENERIC_ERROR = '送信に失敗しました。お手数ですが 047-492-4000 へお電話ください。';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readFormBody(request);
  } catch {
    return NextResponse.json({ error: '送信内容を読み取れませんでした。' }, { status: 400 });
  }

  // 旧サイトと同じく、ボットには成功したように見せて何も送らない
  if (looksLikeSpam(body)) return NextResponse.json({ ok: true });

  const manufacturer = str(body.manufacturer);
  const model = str(body.model);
  const year = str(body.year);
  const mileage = str(body.mileage);
  const sellingDestination = str(body.sellingDestination);
  const sellingTime = str(body.sellingTime);
  const remarks = str(body.remarks);
  const name = str(body.name);
  const phone = str(body.phone);
  const email = str(body.email);

  if (
    !manufacturer || !model || !year || !mileage ||
    !sellingDestination || !sellingTime ||
    !name || !phone || !email
  ) {
    return NextResponse.json({ error: 'すべての必須項目を入力してください。' }, { status: 400 });
  }
  if (!isPhone(phone)) {
    return NextResponse.json({ error: '正しい電話番号形式で入力してください。' }, { status: 400 });
  }
  if (!isEmail(email)) {
    return NextResponse.json({ error: '正しいメールアドレス形式で入力してください。' }, { status: 400 });
  }

  const missing = missingMailEnv();
  if (missing.length > 0) {
    // 設定漏れを「送信できた」ことにすると問い合わせが消える。必ず失敗として返す。
    console.error(`[assessment] SMTP env not configured: ${missing.join(', ')}`);
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  const details = [
    '■車両情報',
    `メーカー: ${labelOf(MANUFACTURERS, manufacturer)}`,
    `車種名: ${model}`,
    `年式: ${labelOf(YEARS, year)}`,
    `走行距離: ${labelOf(MILEAGES, mileage)}`,
    '',
    '■追加情報',
    `検討中の売却先: ${sellingDestination}`,
    `ご売却時期: ${labelOf(SELLING_TIMES, sellingTime)}`,
    ...(remarks ? ['備考・ご要望:', remarks] : []),
    '',
    '■お客様情報',
    `お名前: ${name}`,
    `電話番号: ${phone}`,
    `メールアドレス: ${email}`,
  ].join('\n');

  try {
    // 会社宛が本体。ここが落ちたらお客様には失敗として伝える。
    await sendMail({
      to: adminAddress(),
      subject: `【買取査定依頼】${name}様からの査定依頼`,
      text: `株式会社ファースト　買取査定フォームより査定依頼がありました。\n\n${details}\n`,
      replyTo: email,
    });
  } catch {
    console.error('[assessment] failed to send admin mail');
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  try {
    await sendMail({
      to: email,
      subject: '【株式会社ファースト】査定依頼を受け付けました',
      text:
        `${name} 様\n\n` +
        'この度は株式会社ファーストの買取査定をご依頼いただき、誠にありがとうございます。\n' +
        '下記内容で査定依頼を受け付けましたのでご確認ください。\n\n' +
        `${details}\n\n` +
        '担当スタッフより、改めてご連絡させていただきますので、今しばらくお待ちください。\n\n' +
        'なお、ご不明な点がございましたら、お気軽にお問い合わせください。\n\n' +
        `${SIGNATURE}\n`,
    });
  } catch {
    // 自動返信だけ失敗しても、依頼自体は会社に届いている
    console.error('[assessment] failed to send customer auto-reply');
  }

  return NextResponse.json({ ok: true });
}
