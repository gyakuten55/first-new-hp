import type { Metadata } from 'next';
import { Entries } from '@/components/Entries';
import { Hero } from '@/components/Hero';
import { getPosts, lite, SAMPLE } from '@/lib/blog';
import { heroFrom } from '@/lib/hero';
import { pageName } from '@/lib/shop';

export const metadata: Metadata = {
  title: 'ブログ',
  description: 'スポーツカーの買取と売却についての記事一覧です。車検切れやローン中の車の売り方、査定で見るところ、必要な書類などをまとめています。',
  alternates: { canonical: '/blog' },
  ...(SAMPLE && { robots: { index: false } }),
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <Hero cars={heroFrom('NA6CE')} {...pageName('/blog')}>
        <a href="/kaitori#form">無料買取査定</a>
      </Hero>
      <div className="page-head wrap" id="list"><h2>ブログ</h2></div>
      <Entries posts={posts.map(lite)} />
    </>
  );
}
