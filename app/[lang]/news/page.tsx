import { Box, Flex, Link as ChakraLink } from '@chakra-ui/react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Section } from '@/components/section';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { NewsGrid } from './news-grid';

export async function generateMetadata({ params }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'news', '/news', { headingKey: 'news_heading', title: 'News' });
}

const countryNews = [
  { market: 'AU', locale: 'en-au', headingKey: 'footer_australia', linkKey: 'news_go_australia' },
  { market: 'TH', locale: 'en-th', headingKey: 'footer_thailand', linkKey: 'news_go_thailand' },
  { market: 'GY', locale: 'en-gy', headingKey: 'footer_guyana', linkKey: 'news_go_guyana' },
] as const;

const categoryKeys = {
  hdd_crossings: 'news_category_hdd_crossings',
  hddt_social: 'news_category_hddt_social',
} as const;

async function NewsList({ params }: Pick<PageProps<'/[lang]/news'>, 'params'>) {
  const { lang } = await params;
  const market = marketOf(lang);
  const [posts, siteText] = await Promise.all([getNewsList(market), getSiteText()]);
  const dateFormat = new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const items = posts.map((post) => ({
    id: post._id,
    href: `/${lang}/news/${post.slug}`,
    title: localize(post.title, lang),
    date: dateFormat.format(new Date(post.published_at)),
    category: post.category,
    categoryLabel: post.category ? t(siteText, categoryKeys[post.category], lang) : '',
    image: post.image,
  }));

  return (
    <Section tone="odd" contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
      <NewsGrid
        items={items}
        categories={Object.entries(categoryKeys).map(([value, key]) => ({ value, label: t(siteText, key, lang) }))}
        labels={{
          filter: t(siteText, 'news_filter_label', lang),
          all: t(siteText, 'news_filter_all', lang),
          showing: t(siteText, 'news_showing_count', lang),
          cardLink: t(siteText, 'news_card_link', lang),
          showMore: t(siteText, 'news_show_more', lang),
        }}
      />
    </Section>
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
      crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_news' }]}
      bulletKey="home_news_bullet"
      heading={{ textKey: 'news_page_heading', fill: { country: country.headingKey } }}
    >
      <Flex direction={{ base: 'column', sm: 'row' }} gap={{ base: 2, sm: 6 }} mt="6">
        {countryNews
          .filter((other) => other.market !== market)
          .map((other) => (
            <Box key={other.market}>
              <ChakraLink asChild fontWeight="bold" color="secondary.fg">
                <Link href={`/${other.locale}/news`}>{t(siteText, other.linkKey, lang)}</Link>
              </ChakraLink>
            </Box>
          ))}
      </Flex>
    </PageHeader>
  );
}

export default function NewsPage(props: PageProps<'/[lang]/news'>) {
  return (
    <main>
      <Suspense>
        <NewsHeader params={props.params} />
      </Suspense>
      <Suspense>
        <NewsList params={props.params} />
      </Suspense>
    </main>
  );
}
