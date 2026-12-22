import type { Metadata } from 'next';
import { PortableText } from 'next-sanity';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { localesForMarkets } from '@/lib/routes';
import { localize } from '@/sanity/lib/localize';
import { toLanguageId } from '@/sanity/env';
import { getNewsArticle } from '@/sanity/lib/queries';
import { PageHeader } from '../../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/news/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = await getNewsArticle(marketOf(lang), slug);
  if (!post) return {};
  return pageMetadata({
    lang,
    path: `/news/${slug}`,
    title: localize(post.title, lang),
    description: localize(post.excerpt, lang),
    image: post.image,
    type: 'article',
    available: localesForMarkets(post.markets),
    publishedTime: post.published_at,
  });
}

async function Article({ params }: Pick<PageProps<'/[lang]/news/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const post = await getNewsArticle(marketOf(lang), slug);
  // Also covers posts published for other markets only
  if (!post) notFound();

  const body = post.body?.[toLanguageId(lang)]?.length ? post.body[toLanguageId(lang)] : post.body?.en;
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[
          { textKey: 'nav_home', href: '/' },
          { textKey: 'nav_news', href: '/news' },
          { text: localize(post.title, lang) },
        ]}
        bulletKey="home_news_bullet"
        heading={{ text: localize(post.title, lang) }}
      />
      {body && <PortableText value={body} />}
    </main>
  );
}

export default function NewsArticlePage(props: PageProps<'/[lang]/news/[slug]'>) {
  return (
    <Suspense>
      <Article params={props.params} />
    </Suspense>
  );
}
