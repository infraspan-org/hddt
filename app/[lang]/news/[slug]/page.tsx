import { Badge, Box, Flex, Link as ChakraLink, Skeleton, SkeletonText, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LuArrowLeft } from 'react-icons/lu';
import { CopyLinkButton } from '@/components/copy-link-button';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { marketOf } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { localesForMarkets } from '@/lib/routes';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getNewsArticle } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader, PageHeaderSkeleton } from '../../page-header';
import { categoryKeys, categoryPalettes, formatNewsDate } from '../news-meta';
import { NewsGallery } from './news-gallery';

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
  const [post, siteText] = await Promise.all([getNewsArticle(marketOf(lang), slug), getSiteText()]);
  // Also covers posts published for other markets only
  if (!post) notFound();

  const title = localize(post.title, lang);
  const body = localizeBlocks(post.body, lang);
  const gallery = (post.gallery ?? []).map((image) => ({
    key: image._key,
    url: image.url,
    caption: localize(image.caption, lang),
  }));

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_news', href: '/news' }, { text: title }]}
        bulletKey="home_news_bullet"
        heading={{ text: title }}
      >
        <Flex justify="flex-start" align="center" gap="4" mt="6">
          <Text asChild fontSize="sm" fontWeight="bold" textTransform="uppercase">
            <time dateTime={post.published_at}>{formatNewsDate(lang, post.published_at)}</time>
          </Text>
          {post.category && (
            <Badge colorPalette={categoryPalettes[post.category]} textTransform="uppercase">
              {t(siteText, categoryKeys[post.category], lang)}
            </Badge>
          )}
        </Flex>
        <Box mt="4">
          <CopyLinkButton
            labels={{
              button: t(siteText, 'news_copy_link', lang),
              success: t(siteText, 'news_copy_link_success', lang),
              error: t(siteText, 'news_copy_link_error', lang),
            }}
          />
        </Box>
      </PageHeader>
      {(post.image || body) && (
        <Section tone="odd" contentProps={{ direction: 'column', gap: { base: 8, sm: 10 }, py: { base: 10, sm: 14 } }}>
          {post.image && (
            <Box
              position="relative"
              w="full"
              maxW="4xl"
              aspectRatio="wide"
              bg="bg.muted"
              overflow="hidden"
              rounded="md"
            >
              <Image
                src={post.image}
                alt=""
                fill
                priority
                sizes="(min-width: 56em) 896px, 100vw"
                style={{ objectFit: 'cover' }}
              />
            </Box>
          )}
          {body && <RichText value={body} maxW="4xl" fontSize={{ base: 'md', md: 'lg' }} lineHeight="tall" />}
        </Section>
      )}
      <Section tone="even" contentProps={{ direction: 'column', align: 'flex-start', py: { base: 10, sm: 14 } }}>
        {gallery.length > 0 && (
          <NewsGallery
            images={gallery}
            labels={{
              gallery: t(siteText, 'news_gallery_label', lang),
              previous: t(siteText, 'news_gallery_previous', lang),
              next: t(siteText, 'news_gallery_next', lang),
            }}
          />
        )}
        <ChakraLink asChild mt={gallery.length > 0 ? '7' : '0'} fontWeight="bold" color="secondary.fg">
          <Link href={`/${lang}/news`}>
            <LuArrowLeft />
            {t(siteText, 'news_back_link', lang)}
          </Link>
        </ChakraLink>
      </Section>
    </main>
  );
}

// Same layout as Article, shown while the article loads
function ArticleSkeleton() {
  return (
    <main>
      <PageHeaderSkeleton crumbs={[{ text: '' }, { text: '' }, { text: '' }]}>
        <Flex justify="flex-start" align="center" gap="4" mt="6">
          <Skeleton h="4" w="36" />
          <Skeleton h="5" w="24" />
        </Flex>
        <Skeleton h="10" w="32" mt="4" />
      </PageHeaderSkeleton>
      <Section tone="odd" contentProps={{ direction: 'column', gap: { base: 8, sm: 10 }, py: { base: 10, sm: 14 } }}>
        <Skeleton w="full" maxW="4xl" aspectRatio="wide" rounded="md" />
        <SkeletonText noOfLines={6} h="5" gap="3" maxW="4xl" />
      </Section>
      <Section tone="even" contentProps={{ direction: 'column', align: 'flex-start', py: { base: 10, sm: 14 } }}>
        <Skeleton h="6" w="40" />
      </Section>
    </main>
  );
}

export default function NewsArticlePage(props: PageProps<'/[lang]/news/[slug]'>) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={props.params} />
    </Suspense>
  );
}
