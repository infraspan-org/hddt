import { Box, SkeletonText, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage, getKeyPersonnel } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { InfoSection } from '../info-section';
import { AboutStory, AboutStorySkeleton } from './about-story';
import { KeyPersonnelCarousel } from './key-personnel';

export async function generateMetadata({ params }: PageProps<'/[lang]/about-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'about_us', '/about-us', { headingKey: 'about_heading', title: 'About Us' });
}

async function AboutIntro({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const siteText = await getSiteText();
  return (
    <Text fontSize="2xl" mt={{ base: '6', md: '8' }}>
      {t(siteText, 'about_description', lang)}
    </Text>
  );
}

async function AboutStoryContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const about = await getAboutPage();
  const items = (about?.tabs ?? []).map((tab) => ({
    key: tab._key,
    title: localize(tab.title, lang),
    image: tab.image,
    content: <RichText value={localizeBlocks(tab.content, lang)} />,
  }));
  return <AboutStory items={items} />;
}

async function KeyPersonnelContent({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  const [siteText, people] = await Promise.all([getSiteText(), getKeyPersonnel()]);
  if (people.length === 0) return null;
  return (
    <Box mt="8">
      <KeyPersonnelCarousel
        people={people.map((person) => ({
          id: person._id,
          name: person.name,
          role: localize(person.role, lang),
          bio: localize(person.bio, lang),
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

export default function AboutUsPage({ params }: PageProps<'/[lang]/about-us'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_about_us' }]}
        bulletKey="about_bullet"
        heading={{ textKey: 'about_heading' }}
      >
        <Suspense fallback={<SkeletonText noOfLines={2} h="7" gap="2" rootProps={{ mt: { base: '6', md: '8' } }} />}>
          <AboutIntro params={params} />
        </Suspense>
      </PageHeader>
      <Section reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<AboutStorySkeleton />}>
          <AboutStoryContent params={params} />
        </Suspense>
      </Section>
      <Suspense>
        <InfoSection
          id="key-personnel"
          params={params}
          headingKey="about_key_personnel_heading"
          bulletKey="about_key_personnel_bullet"
          descriptionKey="about_key_personnel_description"
        >
          <Suspense>
            <KeyPersonnelContent params={params} />
          </Suspense>
        </InfoSection>
        <InfoSection
          id="corporate-downloads"
          params={params}
          headingKey="about_downloads_heading"
          bulletKey="about_downloads_bullet"
          descriptionKey="about_downloads_description"
        />
      </Suspense>
    </main>
  );
}
