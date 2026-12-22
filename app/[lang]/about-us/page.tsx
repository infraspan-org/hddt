import { Container, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fixedPageMetadata } from '@/lib/metadata';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/about-us'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'about_us', '/about-us', { headingKey: 'about_heading', title: 'About Us' });
}

async function AboutDescription({ params }: Pick<PageProps<'/[lang]/about-us'>, 'params'>) {
  const { lang } = await params;
  return <Text fontSize={{ base: 'xl', xl: '3xl' }}>{t(await getSiteText(), 'about_description', lang)}</Text>;
}

export default function AboutUsPage({ params }: PageProps<'/[lang]/about-us'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_about_us' }]}
        bulletKey="about_bullet"
        heading={{ textKey: 'about_heading' }}
      />
      <Container maxW="none" px={{ base: 5, sm: 9, md: 14 }} py={{ base: 8, sm: 12 }}>
        <Suspense>
          <AboutDescription params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
