import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Section } from '@/components/section';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { type Crumb, PageHeader, PageHeaderSkeleton } from '../page-header';
import { NewsGrid, NewsGridSkeleton } from './news-grid';
import { categoryKeys, formatNewsDate } from './news-meta';

export async function generateMetadata({ params }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'news', '/news', { headingKey: 'news_heading', title: 'News' });
}

const countryHeadingKeys = { AU: 'footer_australia', TH: 'footer_thailand', GY: 'footer_guyana' } as const;
const crumbs: Crumb[] = [{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_news' }];

async function NewsList({ params }: Pick<PageProps<'/[lang]/news'>, 'params'>) {
  const { lang } = await params;
  const market = marketOf(lang);
  const [posts, siteText] = await Promise.all([getNewsList(market), getSiteText()]);

  const items = posts.map((post) => ({
    id: post._id,
    href: `/${lang}/news/${post.slug}`,
    title: localize(post.title, lang),
    date: formatNewsDate(lang, post.published_at),
    category: post.category,
    categoryLabel: post.category ? t(siteText, categoryKeys[post.category], lang) : '',
    image: post.image,
  }));

  return (
    <NewsGrid
      items={items}
      categories={Object.entries(categoryKeys).map(([value, key]) => ({ value, label: t(siteText, key, lang) }))}
      labels={{
        filter: t(siteText, 'news_filter_label', lang),
        all: t(siteText, 'news_filter_all', lang),
        cardLink: t(siteText, 'news_card_link', lang),
        end: t(siteText, 'news_end', lang),
        backToTop: t(siteText, 'news_back_to_top', lang),
        empty: t(siteText, 'news_empty', lang),
      }}
    />
  );
}

async function NewsHeader({ params }: Pick<PageProps<'/[lang]/news'>, 'params'>) {
  const { lang } = await params;
  const market = marketOf(lang);
  const headingKey = countryHeadingKeys[market as keyof typeof countryHeadingKeys] ?? countryHeadingKeys.AU;
  return (
    <PageHeader
      params={params}
      crumbs={crumbs}
      bulletKey="home_news_bullet"
      heading={{ textKey: 'news_page_heading', fill: { country: headingKey } }}
    />
  );
}

export default function NewsPage(props: PageProps<'/[lang]/news'>) {
  return (
    <main>
      <Suspense fallback={<PageHeaderSkeleton crumbs={crumbs} />}>
        <NewsHeader params={props.params} />
      </Suspense>
      <Section contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<NewsGridSkeleton />}>
          <NewsList params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
