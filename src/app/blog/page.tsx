import type { Metadata } from 'next';
import { Entries } from '@/components/Entries';
import { Hero } from '@/components/Hero';
import { getPosts, lite } from '@/lib/blog';
import { heroFrom } from '@/lib/hero';
import { pageName, SHOP } from '@/lib/shop';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'ブログ',
    description: `${SHOP.name}のブログです。スポーツカーの買取と売却について書いています。`,
    alternates: { canonical: '/blog' },
    ...(!(await getPosts()).length && { robots: { index: false } }), // 記事が 1 本もない間は検索結果に出さない
  };
}

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <Hero cars={heroFrom('NA6CE')} {...pageName('/blog')}>
        <a href="/kaitori#form">無料買取査定</a>
      </Hero>
      <div className="page-head wrap" id="list"><h2>ブログ</h2></div>
      {posts.length ? <Entries posts={posts.map(lite)} /> : <p className="wrap sec">記事はまだありません。</p>}
    </>
  );
}
