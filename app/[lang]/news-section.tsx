import { Box, Button, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';

import { CardCarousel, CardCarouselSkeleton } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';
import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { localize } from '@/sanity/lib/localize';
import { getNewsList } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { NewsCard, type NewsGridItem } from './news/news-card';
import { categoryKeys, formatNewsDate } from './news/news-meta';

const LATEST_COUNT = 10;

function NewsSectionContent({ lang, siteText, items }: { lang: string; siteText?: SiteText; items?: NewsGridItem[] }) {
  const allNewsButton = (
    <Button asChild colorPalette="secondary" variant="subtle" size="lg" width="100%">
      <Link href={`/${lang}/news`}>
        {t(siteText, 'home_news_button', lang)}
        <LuArrowUpRight />
      </Link>
    </Button>
  );
  return (
    <Section id="news" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }} mb="8">
        <Flex direction="column" align="flex-start" minW="0">
          <SectionBullet href="#news" mb="4">
            {t(siteText, 'home_news_bullet', lang)}
          </SectionBullet>
          <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'home_news_heading', lang)}
          </Box>
        </Flex>
        <Box display={{ base: 'none', md: 'block' }} ml="auto">
          {allNewsButton}
        </Box>
      </Flex>
      {!items ? (
        <CardCarouselSkeleton height="80" />
      ) : (
        items.length > 0 && (
          <CardCarousel
            autoScroll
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
        )
      )}
      <Box display={{ base: 'block', md: 'none' }} mt="6">
        {allNewsButton}
      </Box>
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
    category: post.category,
    categoryLabel: post.category ? t(siteText, categoryKeys[post.category], lang) : '',
    image: post.image,
  }));
  return <NewsSectionContent lang={lang} siteText={siteText} items={items} />;
}

export function NewsSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NewsSectionContent lang={lang} />}>
      <CmsNewsSection lang={lang} />
    </Suspense>
  );
}
