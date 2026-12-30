import { NextResponse } from 'next/server';
import { adminAddress, missingMailEnv, sendMail, SIGNATURE } from '@/lib/mail';
import { isEmail, isPhone, looksLikeSpam, readFormBody, str } from '@/lib/form-guard';
import { INQUIRY_TYPES, labelOf } from '@/lib/form-options';

const GENERIC_ERROR = '送信に失敗しました。お手数ですが 047-492-4000 へお電話ください。';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readFormBody(request);
  } catch {
    return NextResponse.json({ error: '送信内容を読み取れませんでした。' }, { status: 400 });
  }

  if (looksLikeSpam(body)) return NextResponse.json({ ok: true });

  if (body.agreed !== true) return NextResponse.json({ error: 'プライバシーポリシーに同意してください。' }, { status: 400 });
  const name = str(body.name);
  const email = str(body.email);
  const phone = str(body.phone);
  const inquiryType = str(body.inquiryType);
  const message = str(body.message);

  if (!name || !email || !phone || !inquiryType || !message) {
    return NextResponse.json({ error: 'すべての必須項目を入力してください。' }, { status: 400 });
  }
  if (!isEmail(email)) {
    return NextResponse.json({ error: '正しいメールアドレス形式で入力してください。' }, { status: 400 });
  }
  if (!isPhone(phone)) {
    return NextResponse.json({ error: '正しい電話番号形式で入力してください。' }, { status: 400 });
  }

  const missing = missingMailEnv();
  if (missing.length > 0) {
    console.error(`[contact] SMTP env not configured: ${missing.join(', ')}`);
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  const details = [
    '■お問い合わせ内容',
    `お問い合わせ種別: ${labelOf(INQUIRY_TYPES, inquiryType)}`,
    'メッセージ:',
    message,
    '',
    '■お客様情報',
    `お名前: ${name}`,
    `メールアドレス: ${email}`,
    `電話番号: ${phone}`,
  ].join('\n');

  try {
    await sendMail({
      to: adminAddress(),
      subject: `【お問い合わせ】${name}様からのお問い合わせ`,
      text: `株式会社ファースト　お問い合わせフォームよりお問い合わせがありました。\n\n${details}\n`,
      replyTo: email,
    });
  } catch {
    console.error('[contact] failed to send admin mail');
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  try {
    await sendMail({
      to: email,
      subject: '【株式会社ファースト】お問い合わせを受け付けました',
      text:
        `${name} 様\n\n` +
        'この度は株式会社ファーストへお問い合わせいただき、誠にありがとうございます。\n' +
        '下記内容でお問い合わせを受け付けましたのでご確認ください。\n\n' +
        `${details}\n\n` +
        '担当スタッフより、改めてご連絡させていただきますので、今しばらくお待ちください。\n\n' +
        `${SIGNATURE}\n`,
    });
  } catch {
    console.error('[contact] failed to send customer auto-reply');
  }

  return NextResponse.json({ ok: true });
}
