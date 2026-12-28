import { Flex, Skeleton, Stack } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuTruck } from 'react-icons/lu';

import { ImageGallery } from '@/components/image-gallery';
import { ListEmptyState } from '@/components/list-empty-state';
import { pageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getEquipment } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { InfoSection, InfoSectionSkeleton } from '../info-section';
import { PageHeader } from '../page-header';
import { EquipmentTable } from './equipment-table';

export async function generateMetadata({ params }: PageProps<'/[lang]/fleet-and-equipment'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/fleet-and-equipment', title: t(siteText, 'fleet_heading', lang) });
}

function FleetGallerySkeleton() {
  return (
    <Flex mt="8" justify="center">
      <Stack w="full" maxW="4xl" gap="3">
        <Skeleton aspectRatio="wide" rounded="xl" />
        <Flex gap="2" justify="center">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} w="16" aspectRatio="wide" rounded="md" />
          ))}
        </Flex>
      </Stack>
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
    return (
      <ListEmptyState
        mt="8"
        icon={<LuTruck />}
        title={t(
          siteText,
          'fleet_our_fleet_empty',
          lang,
          t(siteText, 'fleet_empty', lang, 'Our fleet is coming soon.')
        )}
      />
    );
  return (
    <Flex mt="8" justify="center">
      <ImageGallery
        images={images}
        thumbnails
        labels={{
          gallery: t(siteText, 'nav_fleet_our_fleet', lang),
          previous: t(siteText, 'news_gallery_previous', lang),
          next: t(siteText, 'news_gallery_next', lang),
          close: t(siteText, 'news_gallery_close', lang),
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
      contactHref={`/${lang}/contact-us`}
      rows={items.map((item) => ({
        id: item._id,
        name: localize(item.name, lang),
        model: item.model || '–',
        year: item.year ? String(item.year) : '–',
        price: item.price || '–',
      }))}
      labels={{
        name: t(siteText, 'fleet_label_name', lang, 'Name'),
        model: t(siteText, 'fleet_label_model', lang, 'Model'),
        year: t(siteText, 'fleet_label_year', lang, 'Year'),
        price: t(siteText, 'fleet_label_price', lang, 'Price'),
        selectAll: t(siteText, 'fleet_select_all', lang, 'Select all'),
        selectRow: t(siteText, 'fleet_select_row', lang, 'Select'),
        selected: t(siteText, 'fleet_selected', lang, '{count} selected'),
        inquire: t(siteText, 'fleet_enquire_button', lang, 'Inquire now'),
        empty: t(
          siteText,
          'fleet_sales_empty',
          lang,
          t(siteText, 'fleet_empty', lang, 'No equipment for sale right now.')
        ),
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
