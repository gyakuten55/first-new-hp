import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

/**
 * 旧サイト（process_*_mailer.php）と同じ info@ad-first.jp の SMTP をそのまま使う。
 * 旧サイトはパスワードを PHP に直書きしていたため、ここでは環境変数からのみ読む。
 */
const REQUIRED_ENV = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'] as const;

export const missingMailEnv = () => REQUIRED_ENV.filter((key) => !process.env[key]);

let cached: Transporter | null = null;

const transporter = () => {
  if (cached) return cached;
  const port = Number(process.env.SMTP_PORT);
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    // 465 は接続時点から TLS、587 は STARTTLS で昇格させる
    secure: port === 465,
    requireTLS: port !== 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: { user: process.env.SMTP_USER as string, pass: process.env.SMTP_PASS as string },
  });
  return cached;
};

/** 問い合わせの届け先。既定は送信アカウントと同じ */
export const adminAddress = () => process.env.MAIL_TO || (process.env.SMTP_USER as string);

const fromAddress = () => process.env.MAIL_FROM || `株式会社ファースト <${process.env.SMTP_USER}>`;

export interface MailInput {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export const sendMail = ({ to, subject, text, replyTo }: MailInput) =>
  transporter().sendMail({ from: fromAddress(), to, subject, text, replyTo });

/** お客様宛の自動返信に付ける署名。旧サイトの文面をそのまま踏襲する */
export const SIGNATURE = [
  '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
  '株式会社ファースト',
  '〒270-1437 千葉県白井市木831-11',
  'TEL: 047-492-4000',
  '営業時間: 10:00-19:00（火曜・第1第3月曜定休）',
  'E-mail: info@ad-first.jp',
  'Web: https://www.ad-first.jp/',
  '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
].join('\n');
