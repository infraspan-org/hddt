import { Box, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuLayers } from 'react-icons/lu';

import { ListEmptyState } from '@/components/list-empty-state';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { pageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { CapabilityStory, CapabilityStorySkeleton } from './capability-story';

export async function generateMetadata({ params }: PageProps<'/[lang]/capabilities'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/capabilities', title: t(siteText, 'capabilities_heading', lang) });
}

async function CapabilitiesContent({ params }: Pick<PageProps<'/[lang]/capabilities'>, 'params'>) {
  const { lang } = await params;
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage()]);
  const capabilities = about?.capabilities ?? [];
  if (capabilities.length === 0)
    return (
      <ListEmptyState
        icon={<LuLayers />}
        title={t(siteText, 'capabilities_empty', lang, 'Capabilities coming soon.')}
      />
    );
  return (
    <CapabilityStory
      items={capabilities.map((capability) => ({
        key: capability._key,
        title: localize(capability.title, lang),
        image: capability.image,
        content: <RichText value={localizeBlocks(capability.content, lang)} />,
      }))}
    />
  );
}

export default function CapabilitiesPage({ params }: PageProps<'/[lang]/capabilities'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_capabilities' }]}
        heading={{ textKey: 'capabilities_heading' }}
      />
      <Section reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<CapabilityStorySkeleton />}>
          <CapabilitiesContent params={params} />
        </Suspense>
      </Section>
    </main>
  );
}
