import { Flex, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ImageGallery } from '@/components/image-gallery';
import { pageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getEquipment } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { InfoSection } from '../info-section';
import { PageHeader } from '../page-header';
import { EquipmentTable } from './equipment-table';

export async function generateMetadata({ params }: PageProps<'/[lang]/fleet-and-equipment'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/fleet-and-equipment', title: t(siteText, 'fleet_heading', lang) });
}

async function FleetGallery({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  const images = equipment
    .filter((item) => !item.for_sale && item.image)
    .map((item) => ({ key: item._id, url: item.image!, caption: localize(item.name, lang) }));
  if (images.length === 0) return <EmptyText lang={lang} siteText={siteText} />;
  return (
    <Flex mt="8" justify="center">
      <ImageGallery
        images={images}
        thumbnails
        autoplay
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
  if (items.length === 0) return <EmptyText lang={lang} siteText={siteText} />;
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
      }}
    />
  );
}

function EmptyText({ lang, siteText }: { lang: string; siteText: SiteText }) {
  return (
    <Text mt="6" color="fg.muted">
      {t(siteText, 'fleet_empty', lang, '')}
    </Text>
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
      <Suspense>
        <InfoSection
          id="our-fleet"
          params={params}
          headingKey="fleet_our_fleet_heading"
          descriptionKey="fleet_our_fleet_description"
        >
          <Suspense>
            <FleetGallery params={params} />
          </Suspense>
        </InfoSection>
        <InfoSection
          id="equipment-sales"
          params={params}
          headingKey="fleet_equipment_sales_heading"
          descriptionKey="fleet_equipment_sales_description"
        >
          <Suspense>
            <SalesTable params={params} />
          </Suspense>
        </InfoSection>
      </Suspense>
    </main>
  );
}
