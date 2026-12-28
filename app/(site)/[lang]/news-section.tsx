import { Link as ChakraLink, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowRight, LuNewspaper } from 'react-icons/lu';

import { CardCarousel } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';
import { ListEmptyState } from '@/components/list-empty-state';
import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { NewsCard, type NewsGridItem } from './news/news-card';
import { formatNewsDate, newsBadge } from './news/news-meta';
import { NewsSkeleton } from './section-skeletons';

const LATEST_COUNT = 10;

function NewsSectionContent({ lang, siteText, items }: { lang: string; siteText: SiteText; items: NewsGridItem[] }) {
  const allNewsButton = (
    <ChakraLink
      asChild
      fontWeight="bold"
      color="secondary.fg"
      ml={{ md: 'auto' }}
      _hover={{ textDecoration: 'underline' }}
    >
      <Link href={`/${lang}/news`}>
        {t(siteText, 'home_news_button', lang)}
        <LuArrowRight />
      </Link>
    </ChakraLink>
  );
  return (
    <Section id="news" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }} mb="8">
        <Flex direction="column" align="flex-start" minW="0">
          <SectionHeading href="#news" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'home_news_heading', lang)}
          </SectionHeading>
        </Flex>
        {allNewsButton}
      </Flex>
      {items.length === 0 && (
        <ListEmptyState icon={<LuNewspaper />} title={t(siteText, 'news_empty', lang, 'No news yet.')} />
      )}
      {items.length > 0 && (
        <CardCarousel
          labels={{
            previous: t(siteText, 'news_gallery_previous', lang),
            next: t(siteText, 'news_gallery_next', lang),
          }}
        >
          {items.map((item) => (
            <NewsCard
              key={item.id}
              item={item}
              variant="subtle"
              stackMeta
              cardLink={t(siteText, 'news_card_link', lang)}
              imageSizes="(min-width: 62em) 33vw, (min-width: 48em) 50vw, 75vw"
              {...carouselItemProps}
            />
          ))}
        </CardCarousel>
      )}
    </Section>
  );
}

async function CmsNewsSection({ lang }: { lang: string }) {
  const [siteText, posts] = await Promise.all([getSiteText(), getNewsList()]);
  const items = posts.slice(0, LATEST_COUNT).map((post) => ({
    id: post._id,
    href: `/${lang}/news/${post.slug}`,
    title: localize(post.title, lang),
    date: formatNewsDate(lang, post.published_at),
    ...newsBadge(post.category, lang),
    image: post.image,
  }));
  return <NewsSectionContent lang={lang} siteText={siteText} items={items} />;
}

export function NewsSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NewsSkeleton />}>
      <CmsNewsSection lang={lang} />
    </Suspense>
  );
}
