/**
 * 旧サイトと同じスパム判定。
 *  - ハニーポット（画面に出ていない入力欄）に何か入っていればボット
 *  - フォーム表示から 3 秒未満での送信もボット
 * どちらも人間の操作では起きない。
 */
const HONEYPOT_FIELDS = ['website', 'phone_confirm', 'comment'] as const;
const MIN_FILL_MS = 3000;

export const looksLikeSpam = (body: Record<string, unknown>) => {
  for (const field of HONEYPOT_FIELDS) {
    const value = body[field];
    if (typeof value === 'string' && value.trim() !== '') return true;
  }
  const loadedAt = Number(body.form_load_time);
  if (Number.isFinite(loadedAt) && loadedAt > 0 && Date.now() - loadedAt < MIN_FILL_MS) return true;
  return false;
};

export const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const isEmail = (value: string) => /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(value);

/** 旧サイトと同じく、記号を除いた 0 始まりの 10〜11 桁を有効とする */
export const isPhone = (value: string) => /^0\d{9,10}$/.test(value.replace(/\D/g, ''));

/** Reject malformed or oversized requests before contacting the mail server. */
export async function readFormBody(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get('origin') !== new URL(request.url).origin) throw new Error('Invalid origin');
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Error('Invalid content type');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Empty body');
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 24000) { await reader.cancel(); throw new Error('Body too large'); }
    chunks.push(value);
  }
  const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body');
  for (const [key, value] of Object.entries(body)) {
    if (typeof value !== 'string') continue;
    const multiline = key === 'message' || key === 'remarks';
    if (value.length > (multiline ? 4000 : 254) || /[\u0000]/.test(value) || (!multiline && /[\r\n]/.test(value))) throw new Error('Invalid field');
  }
  return body as Record<string, unknown>;
}
