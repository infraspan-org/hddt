import { Box, Flex, Link as ChakraLink, Skeleton, SkeletonText, Stack, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuDownload, LuFolderOpen, LuUsers } from 'react-icons/lu';

import { ListEmptyState } from '@/components/list-empty-state';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage, getCorporateDownloads, getKeyPersonnel } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { InfoSection, InfoSectionSkeleton } from '../info-section';
import { AboutTabs } from './about-tabs';
import { KeyPersonnelCarousel } from './key-personnel';

export async function generateMetadata({ params }: PageProps<'/[lang]/about-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'about_us', '/about-us', { headingKey: 'about_heading', title: 'About Us' });
}

async function AboutIntro({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const siteText = await getSiteText();
  return (
    <Text fontSize="xl" mt={{ base: '6', md: '8' }}>
      {t(siteText, 'about_description', lang)}
    </Text>
  );
}

// The scroll story (./about-story) is hidden for now because of scroll stutter on the bottom sections

async function KeyPersonnelContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const [siteText, people] = await Promise.all([getSiteText(), getKeyPersonnel()]);
  if (people.length === 0)
    return (
      <ListEmptyState
        mt="8"
        icon={<LuUsers />}
        title={t(siteText, 'about_key_personnel_empty', lang, 'Our team will be introduced soon.')}
      />
    );
  return (
    <Box mt="8">
      <KeyPersonnelCarousel
        people={people.map((person) => ({
          id: person._id,
          name: person.name,
          role: localize(person.role, lang),
          bio: <RichText value={localizeBlocks(person.bio, lang)} />,
          photo: person.photo,
        }))}
        labels={{
          previous: t(siteText, 'news_gallery_previous', lang),
          next: t(siteText, 'news_gallery_next', lang),
        }}
      />
    </Box>
  );
}

async function AboutTabsContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const about = await getAboutPage();
  const items = (about?.tabs ?? []).map((tab) => ({
    key: tab._key,
    title: localize(tab.title, lang),
    image: tab.image,
    content: <RichText value={localizeBlocks(tab.content, lang)} />,
  }));
  if (items.length === 0) return null;
  return (
    <Section id="about-tabs" reveal={false} contentProps={{ direction: 'column', pt: { base: 8, sm: 12 } }}>
      <AboutTabs items={items} />
    </Section>
  );
}

function AboutTabsSkeleton() {
  return (
    <Section id="about-tabs" reveal={false} contentProps={{ direction: 'column', pt: { base: 8, sm: 12 } }}>
      <Stack mt="8" gap="6" maxW="4xl" overflowX="hidden">
        <Flex gap="4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} h="10" w="40" />
          ))}
        </Flex>
        <Skeleton aspectRatio="wide" rounded="xl" />
        <SkeletonText noOfLines={4} gap="3" />
      </Stack>
    </Section>
  );
}

function KeyPersonnelSkeleton() {
  return (
    <Flex mt="8" gap="4" overflow="hidden">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} h="96" flex="1" minW="64" rounded="xl" />
      ))}
    </Flex>
  );
}

async function DownloadsContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const [siteText, downloads] = await Promise.all([getSiteText(), getCorporateDownloads()]);
  if (downloads.length === 0)
    return (
      <ListEmptyState
        mt="8"
        icon={<LuFolderOpen />}
        title={t(siteText, 'about_downloads_empty', lang, 'No documents available yet.')}
      />
    );
  return (
    <Stack as="ul" mt="8" gap="3" maxW="3xl" listStyleType="none" p="0">
      {downloads.map((file) => (
        <li key={file._id}>
          <ChakraLink
            href={file.url}
            download
            display="flex"
            alignItems="center"
            gap="4"
            p="4"
            rounded="xl"
            bg="bg.subtle"
            textDecoration="none"
            _hover={{ bg: 'bg.muted' }}
          >
            <LuDownload size={22} />
            <Box>
              <Text fontWeight="bold">{localize(file.title, lang)}</Text>
              {localize(file.description, lang) && (
                <Text fontSize="sm" color="fg.muted">
                  {localize(file.description, lang)}
                </Text>
              )}
            </Box>
          </ChakraLink>
        </li>
      ))}
    </Stack>
  );
}

function DownloadsSkeleton() {
  return (
    <Stack mt="8" gap="3" maxW="3xl">
      {[0, 1].map((i) => (
        <Skeleton key={i} h="16" rounded="xl" />
      ))}
    </Stack>
  );
}

export default function AboutUsPage({ params }: PageProps<'/[lang]/about-us'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_about_us' }]}
        heading={{ textKey: 'about_heading' }}
      >
        <Suspense fallback={<SkeletonText noOfLines={2} h="7" gap="2" rootProps={{ mt: { base: '6', md: '8' } }} />}>
          <AboutIntro params={params} />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<AboutTabsSkeleton />}>
        <AboutTabsContent params={params} />
      </Suspense>
      <Suspense
        fallback={
          <>
            <InfoSectionSkeleton />
            <InfoSectionSkeleton />
          </>
        }
      >
        <InfoSection
          id="key-personnel"
          params={params}
          headingKey="about_key_personnel_heading"
          descriptionKey="about_key_personnel_description"
        >
          <Suspense fallback={<KeyPersonnelSkeleton />}>
            <KeyPersonnelContent params={params} />
          </Suspense>
        </InfoSection>
        <InfoSection
          id="corporate-downloads"
          params={params}
          headingKey="about_downloads_heading"
          descriptionKey="about_downloads_description"
        >
          <Suspense fallback={<DownloadsSkeleton />}>
            <DownloadsContent params={params} />
          </Suspense>
        </InfoSection>
      </Suspense>
    </main>
  );
}
