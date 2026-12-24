import { Box, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { pageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { AboutCapabilities } from '../about-us/about-capabilities';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/capabilities'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/capabilities', title: t(siteText, 'capabilities_heading', lang) });
}

async function CapabilitiesContent({ params }: Pick<PageProps<'/[lang]/capabilities'>, 'params'>) {
  const { lang } = await params;
  const [about] = await Promise.all([getAboutPage()]);
  const capabilities = (about?.capabilities ?? []).map((capability) => ({
    title: localize(capability.title, lang),
    image: capability.image,
    content: <RichText value={localizeBlocks(capability.content, lang)} />,
  }));
  return <AboutCapabilities capabilities={capabilities} />;
}

export default function CapabilitiesPage({ params }: PageProps<'/[lang]/capabilities'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_capabilities' }]}
        bulletKey="capabilities_bullet"
        heading={{ textKey: 'capabilities_heading' }}
      />
      <Section reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense
          fallback={
            <Box>
              <Skeleton h="10" w="full" mb="6" />
              <Skeleton h="64" w="full" />
            </Box>
          }
        >
          <CapabilitiesContent params={params} />
        </Suspense>
      </Section>
    </main>
  );
}
