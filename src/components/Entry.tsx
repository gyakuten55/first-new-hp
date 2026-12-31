import Link from 'next/link';
import { day, type PostLite } from '@/lib/post';
import { Logo } from './Logo';

/** ブログの記事 1 本。lead は一覧の先頭に大きく出すとき */
export function Entry({ post, lead = false }: { post: PostLite; lead?: boolean }) {
  const { eyecatch } = post;
  return (
    <Link className="entry" data-lead={lead} href={`/blog/${post.id}`}>
      <div className="entry-photo">
        {eyecatch ? <img src={eyecatch.url} alt="" width={eyecatch.width} height={eyecatch.height} loading={lead ? 'eager' : 'lazy'} decoding="async" /> : <Logo />}
      </div>
      <div>
        <p className="entry-meta"><time dateTime={post.publishedAt}>{day(post.publishedAt)}</time>{post.category?.name}</p>
        <h3>{post.title}</h3>
        {lead && <p>{post.description}</p>}
      </div>
    </Link>
  );
}
