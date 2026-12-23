import { Flex, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Section } from '@/components/section';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { type Crumb, PageHeader, PageHeaderSkeleton } from '../page-header';
import { CountryNewsLinks } from './country-news-links';
import { NewsGrid, NewsGridSkeleton } from './news-grid';
import { categoryKeys, countryLinksLayout, formatNewsDate } from './news-meta';

export async function generateMetadata({ params }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'news', '/news', { headingKey: 'news_heading', title: 'News' });
}

const countryNews = [
  { market: 'AU', locale: 'en-au', headingKey: 'footer_australia', linkKey: 'news_go_australia' },
  { market: 'TH', locale: 'en-th', headingKey: 'footer_thailand', linkKey: 'news_go_thailand' },
  { market: 'GY', locale: 'en-gy', headingKey: 'footer_guyana', linkKey: 'news_go_guyana' },
] as const;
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
        showing: t(siteText, 'news_showing_count', lang),
        cardLink: t(siteText, 'news_card_link', lang),
        showMore: t(siteText, 'news_show_more', lang),
        empty: t(siteText, 'news_empty', lang),
      }}
    />
  );
}

async function NewsHeader({ params }: Pick<PageProps<'/[lang]/news'>, 'params'>) {
  const { lang } = await params;
  const market = marketOf(lang);
  const country = countryNews.find((c) => c.market === market) ?? countryNews[0];
  const siteText = await getSiteText();
  return (
    <PageHeader
      params={params}
      crumbs={crumbs}
      bulletKey="home_news_bullet"
      heading={{ textKey: 'news_page_heading', fill: { country: country.headingKey } }}
    >
      <CountryNewsLinks
        links={countryNews
          .filter((other) => other.market !== market)
          .map((other) => ({
            market: other.market,
            href: `/${other.locale}/news`,
            label: t(siteText, other.linkKey, lang),
            country: t(siteText, other.headingKey, lang),
          }))}
        labels={{
          title: t(siteText, 'news_leave_title', lang),
          description: t(siteText, 'news_leave_description', lang),
          cancel: t(siteText, 'news_leave_cancel', lang),
          confirm: t(siteText, 'news_leave_confirm', lang),
        }}
      />
    </PageHeader>
  );
}

export default function NewsPage(props: PageProps<'/[lang]/news'>) {
  return (
    <main>
      <Suspense
        fallback={
          <PageHeaderSkeleton crumbs={crumbs}>
            <Flex {...countryLinksLayout}>
              <Skeleton h="6" w="44" />
              <Skeleton h="6" w="40" />
            </Flex>
          </PageHeaderSkeleton>
        }
      >
        <NewsHeader params={props.params} />
      </Suspense>
      <Section tone="odd" contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<NewsGridSkeleton />}>
          <NewsList params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
