import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { localeAlternates } from '@/lib/routes';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { PageHeading } from '../page-heading';

export async function generateMetadata({ params }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await params;
  return { title: 'News', alternates: localeAlternates(lang, '/news') };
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
      <PageHeading params={props.params} textKey="news_heading" />
      <Suspense>
        <NewsList params={props.params} />
      </Suspense>
    </main>
  );
}
