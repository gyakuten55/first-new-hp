import 'server-only';
import { POSTS } from '@/data/posts';
import type { Post, PostLite } from './post';

/**
 * 記事の取り出し口。いまは見本（src/data/posts.ts）を返している。
 * microCMS につなぐときは、この 2 つの中身だけを差し替える。ページ側は直さなくてよい（手順は README）。
 */
export async function getPosts(): Promise<Post[]> {
  return POSTS.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
export async function getPost(id: string): Promise<Post | undefined> {
  return POSTS.find((p) => p.id === id);
}

/** 見本の記事の間は、検索結果にもサイトマップにも出さない */
export { SAMPLE } from '@/data/posts';

export const lite = ({ id, publishedAt, title, description, category, eyecatch }: Post): PostLite => ({ id, publishedAt, title, description, category, eyecatch });
