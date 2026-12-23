import { Box, Skeleton, SkeletonText, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { AboutCapabilities, AboutCapabilitiesSkeleton } from './about-capabilities';
import { AboutImages, AboutImagesSkeleton } from './about-images';
import { AboutTabs, AboutTabsSkeleton } from './about-tabs';

export async function generateMetadata({ params }: PageProps<'/[lang]/about-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'about_us', '/about-us', { headingKey: 'about_heading', title: 'About Us' });
}

async function AboutIntro({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage(marketOf(lang))]);
  const images = (about?.images ?? []).map((image) => ({ url: image.url, alt: localize(image.alt, lang) }));
  return (
    <>
      <Text fontSize="2xl" mt={{ base: '6', md: '8' }} mb={{ base: '6', md: '10' }}>
        {t(siteText, 'about_description', lang)}
      </Text>
      {images.length > 0 && <AboutImages images={images} />}
    </>
  );
}

async function AboutTabsContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const about = await getAboutPage(marketOf(lang));
  const tabs = (about?.tabs ?? []).map((tab) => ({
    key: tab._key,
    title: localize(tab.title, lang),
    content: <RichText value={localizeBlocks(tab.content, lang)} />,
  }));
  return <AboutTabs tabs={tabs} />;
}

async function CapabilitiesContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage(marketOf(lang))]);
  const capabilities = (about?.capabilities ?? []).map((capability) => ({
    title: localize(capability.title, lang),
    image: capability.image,
    content: <RichText value={localizeBlocks(capability.content, lang)} />,
  }));
  return (
    <>
      <Box>
        <SectionBullet href="#capabilities" mb="4">
          {t(siteText, 'capabilities_bullet', lang)}
        </SectionBullet>
      </Box>
      <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }} mb={{ base: 6, md: 8 }}>
        {t(siteText, 'capabilities_heading', lang)}
      </Box>
      <AboutCapabilities capabilities={capabilities} />
    </>
  );
}

export default function AboutUsPage({ params }: PageProps<'/[lang]/about-us'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_about_us' }]}
        bulletKey="about_bullet"
        heading={{ textKey: 'about_heading' }}
      >
        <Suspense
          fallback={
            <>
              <SkeletonText
                noOfLines={2}
                h="7"
                gap="2"
                rootProps={{ mt: { base: '6', md: '8' }, mb: { base: '6', md: '10' } }}
              />
              <AboutImagesSkeleton />
            </>
          }
        >
          <AboutIntro params={params} />
        </Suspense>
      </PageHeader>
      <Section tone="odd" contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<AboutTabsSkeleton />}>
          <AboutTabsContent params={params} />
        </Suspense>
      </Section>
      <Section tone="even" id="capabilities" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
        <Suspense
          fallback={
            <>
              <Skeleton h="4" w="28" mb="4" />
              <Skeleton h={{ base: '8', lg: '9', xl: '12' }} w={{ base: '3/5', md: '1/3' }} mb={{ base: 6, md: 8 }} />
              <AboutCapabilitiesSkeleton />
            </>
          }
        >
          <CapabilitiesContent params={params} />
        </Suspense>
      </Section>
    </main>
  );
}
