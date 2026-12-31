/** ブログの記事の形。microCMS の「コンテンツ API」が返す JSON にそのまま合わせてある */
export interface Post {
  id: string; // URL になる（/blog/<id>）
  publishedAt: string; // UTC の ISO 8601
  revisedAt: string;
  title: string;
  description: string; // 一覧の先頭と、検索結果に出る説明文
  category: { id: string; name: string } | null;
  eyecatch?: { url: string; width?: number; height?: number; alt?: string };
  content: string; // リッチエディタの HTML
}
/** 一覧に渡す分。本文まで渡すと、一覧のページが重くなる */
export type PostLite = Omit<Post, 'content' | 'revisedAt'>;

const DAY = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
/** 日本時間の日付にする（2026.12.28） */
export const day = (iso: string) => DAY.format(new Date(iso)).replaceAll('/', '.');

const CHARS: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, c: string) => CHARS[c]).trim();

/** 本文の大見出し（h2）から目次を作る。id が付いていない見出しには付ける */
export function withToc(html: string) {
  const toc: { id: string; text: string }[] = [];
  const body = html.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (all, attrs: string, inner: string) => {
    const text = plain(inner);
    if (!text) return all;
    const own = attrs.match(/\bid="([^"]+)"/)?.[1];
    const id = own ?? `s${toc.length + 1}`;
    toc.push({ id, text });
    return own ? all : `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  return { body, toc };
}
