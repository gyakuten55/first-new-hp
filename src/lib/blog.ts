import 'server-only';
import type { Post, PostLite } from './post';

/** 記事はまだない。microCMS につなぐときは、ここを取り出す処理に差し替える（手順は README） */
const POSTS: Post[] = [];

/** 記事を新しい順に返す。ページが使うのはこの 2 つだけなので、差し替えてもページ側は直さなくてよい */
export async function getPosts(): Promise<Post[]> {
  return POSTS.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
export async function getPost(id: string): Promise<Post | undefined> {
  return POSTS.find((p) => p.id === id);
}

export const lite = ({ id, publishedAt, title, description, category, eyecatch }: Post): PostLite => ({ id, publishedAt, title, description, category, eyecatch });
