import { Box, Flex, Skeleton, Stack } from '@chakra-ui/react';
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
import { EquipmentTable } from '@/components/fleet/equipment-table';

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

function SalesTableSkeleton() {
  return (
    <Stack mt="6" gap="3">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} h="12" rounded="md" />
      ))}
    </Stack>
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

async function SalesTable({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  const items = equipment.filter((item) => item.for_sale);
  return (
    <EquipmentTable
      contactHref={`/${lang}${contactPath('equipment_sales')}`}
      rows={items.map((item) => ({
        id: item._id,
        name: localize(item.name, lang),
        model: item.model || '–',
        year: item.year ? String(item.year) : '–',
        price: item.price || '–',
      }))}
      labels={{
        name: t(siteText, 'fleet_label_name', lang),
        model: t(siteText, 'fleet_label_model', lang),
        year: t(siteText, 'fleet_label_year', lang),
        price: t(siteText, 'fleet_label_price', lang),
        selectAll: t(siteText, 'fleet_select_all', lang),
        selectRow: t(siteText, 'fleet_select_row', lang),
        selected: t(siteText, 'fleet_selected', lang),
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
              <SalesTableSkeleton />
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
          <Suspense fallback={<SalesTableSkeleton />}>
            <SalesTable params={params} />
          </Suspense>
        </InfoSection>
      </Suspense>
    </main>
  );
}
