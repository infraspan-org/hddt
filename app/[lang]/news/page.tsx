import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'news', '/news', { headingKey: 'news_heading', title: 'News' });
}

async function NewsList({ params }: Pick<PageProps<'/[lang]/news'>, 'params'>) {
  const { lang } = await params;
  const posts = (await getNewsList(marketOf(lang))) ?? [];
  return (
    <ul>
      {posts.map((post) => (
        <li key={post._id}>
          <Link href={`/${lang}/news/${post.slug}`}>{localize(post.title, lang)}</Link>
          <p>{localize(post.excerpt, lang)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function NewsPage(props: PageProps<'/[lang]/news'>) {
  return (
    <main>
      <PageHeader
        params={props.params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_news' }]}
        bulletKey="home_news_bullet"
        heading={{ textKey: 'home_news_heading' }}
      />
      <Suspense>
        <NewsList params={props.params} />
      </Suspense>
    </main>
  );
}
