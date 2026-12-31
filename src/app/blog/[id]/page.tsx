import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Assess } from '@/components/Assess';
import { Entry } from '@/components/Entry';
import { Img } from '@/components/Img';
import { getPost, getPosts, lite, SAMPLE } from '@/lib/blog';
import { day, withToc } from '@/lib/post';
import { SHOP, TEL_HREF } from '@/lib/shop';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getPosts()).map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).id);
  if (!post) return { title: 'ページが見つかりません', robots: { index: false } };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.id}` },
    openGraph: { type: 'article', publishedTime: post.publishedAt, modifiedTime: post.revisedAt, images: [post.eyecatch?.url ?? '/img/og.jpg'] },
    ...(SAMPLE && { robots: { index: false } }),
  };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  const { body, toc } = withToc(post.content);
  const { eyecatch, category } = post;
  const others = (await getPosts()).filter((p) => p.id !== id)
    .sort((a, b) => Number(b.category?.id === category?.id) - Number(a.category?.id === category?.id))
    .slice(0, 3);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.revisedAt,
    mainEntityOfPage: `${SHOP.url}/blog/${id}`,
    ...(eyecatch && { image: new URL(eyecatch.url, SHOP.url).href }),
    author: { '@type': 'Organization', name: SHOP.name, url: SHOP.url },
    publisher: { '@type': 'Organization', name: SHOP.name, url: SHOP.url },
  };

  return (
    <>
      <article className="article">
        <header>
          <p className="crumb">
            <Link href="/blog#list">ブログ</Link>
            {category && <>　/　<Link href={`/blog?category=${category.id}#list`}>{category.name}</Link></>}
          </p>
          <h1>{post.title}</h1>
          <p className="article-date">
            <time dateTime={post.publishedAt}>{day(post.publishedAt)}</time>
            {day(post.revisedAt) !== day(post.publishedAt) && <>　更新 <time dateTime={post.revisedAt}>{day(post.revisedAt)}</time></>}
          </p>
        </header>
        {eyecatch && <img className="article-photo" src={eyecatch.url} alt={eyecatch.alt ?? ''} width={eyecatch.width} height={eyecatch.height} fetchPriority="high" />}
        <aside>
          <div>
            {toc.length > 1 && (
              <nav className="toc" aria-label="目次">
                <p>目次</p>
                <ol>{toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ol>
              </nav>
            )}
            <div className="article-assess">
              <a href="#form">
                <Img name="carrier" widths={[900]} ratio={1478 / 1108} alt="" />
                <span>無料買取査定</span>
              </a>
              <p>出張査定は全国無料です。</p>
              <a className="tel" href={TEL_HREF}>{SHOP.tel}</a>
            </div>
          </div>
        </aside>
        <div className="article-body" dangerouslySetInnerHTML={{ __html: body }} />
      </article>

      <Assess />

      <section className="wrap sec first">
        <div className="top"><h2>ほかの記事</h2><Link href="/blog">すべて見る</Link></div>
        <div className="entries">{others.map((p) => <Entry key={p.id} post={lite(p)} />)}</div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
