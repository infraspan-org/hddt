import { Box, Flex, SimpleGrid, Stack } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuTruck } from 'react-icons/lu';

import { ImageGallery } from '@/components/ui/image-gallery';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { contactPath } from '@/lib/contact/categories';
import { pageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getEquipment } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { InfoSection, InfoSectionSkeleton } from '@/components/layout/info-section';
import { PageHeader } from '@/components/layout/page-header';
import { EquipmentSales } from '@/components/fleet/equipment-sales';

export async function generateMetadata({ params }: PageProps<'/[lang]/fleet-and-equipment'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/fleet-and-equipment', title: t(siteText, 'fleet_heading', lang) });
}

function FleetGallerySkeleton() {
  return (
    <Flex mt="8">
      <LoadingSpinner>
        <Flex justify="center">
          <Stack w="full" maxW="4xl" gap="0">
            <Box aspectRatio="wide" />
            {/* Caption, then the square thumbnails */}
            <Box mt="3" h="5" />
            <Box mt="4" h={{ base: '14', md: '20' }} />
          </Stack>
        </Flex>
      </LoadingSpinner>
    </Flex>
  );
}

// Spinner over invisible cards, so the section keeps its height when the cards arrive
function SalesSkeleton() {
  return (
    <Flex mt="8">
      <LoadingSpinner>
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={{ base: '4.5', md: '6' }}>
          {Array.from({ length: 3 }, (_, i) => (
            <Stack key={i} gap="0">
              <Box aspectRatio="4/3" />
              <Box h="64" />
            </Stack>
          ))}
        </SimpleGrid>
      </LoadingSpinner>
    </Flex>
  );
}

async function FleetGallery({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  const images = equipment
    .filter((item) => !item.for_sale && item.image)
    .map((item) => ({ key: item._id, url: item.image!, caption: localize(item.name, lang) }));
  if (images.length === 0)
    return <ListEmptyState mt="8" icon={<LuTruck />} title={t(siteText, 'fleet_our_fleet_empty', lang)} />;
  return (
    <Flex mt="8" justify="center">
      <ImageGallery
        images={images}
        thumbnails
        labels={{
          gallery: t(siteText, 'nav_fleet_our_fleet', lang),
          previous: t(siteText, 'common_previous', lang),
          next: t(siteText, 'common_next', lang),
          close: t(siteText, 'common_close', lang),
        }}
      />
    </Flex>
  );
}

async function Sales({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  const items = equipment.filter((item) => item.for_sale);
  return (
    <EquipmentSales
      contactHref={`/${lang}${contactPath('equipment_sales')}`}
      items={items.map((item) => ({
        id: item._id,
        name: localize(item.name, lang),
        description: localize(item.description, lang),
        image: item.image,
      }))}
      labels={{
        select: t(siteText, 'fleet_card_select', lang),
        selected: t(siteText, 'fleet_card_selected', lang),
        selectedCount: t(siteText, 'fleet_selected', lang),
        inquire: t(siteText, 'fleet_enquire_button', lang),
        empty: t(siteText, 'fleet_sales_empty', lang),
      }}
    />
  );
}

export default function FleetPage({ params }: PageProps<'/[lang]/fleet-and-equipment'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_fleet' }]}
        heading={{ textKey: 'fleet_heading' }}
      />
      <Suspense
        fallback={
          <>
            <InfoSectionSkeleton>
              <FleetGallerySkeleton />
            </InfoSectionSkeleton>
            <InfoSectionSkeleton>
              <SalesSkeleton />
            </InfoSectionSkeleton>
          </>
        }
      >
        <InfoSection
          id="our-fleet"
          params={params}
          headingKey="fleet_our_fleet_heading"
          descriptionKey="fleet_our_fleet_description"
        >
          <Suspense fallback={<FleetGallerySkeleton />}>
            <FleetGallery params={params} />
          </Suspense>
        </InfoSection>
        <InfoSection
          id="equipment-sales"
          params={params}
          headingKey="fleet_equipment_sales_heading"
          descriptionKey="fleet_equipment_sales_description"
        >
          <Suspense fallback={<SalesSkeleton />}>
            <Sales params={params} />
          </Suspense>
        </InfoSection>
      </Suspense>
    </main>
  );
}
