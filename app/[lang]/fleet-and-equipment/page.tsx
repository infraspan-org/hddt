import type { Metadata } from 'next';
import { Suspense } from 'react';

import { pageMetadata } from '@/lib/metadata';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { InfoSection } from '../info-section';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/fleet-and-equipment'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/fleet-and-equipment', title: t(siteText, 'fleet_heading', lang) });
}

export default function FleetPage({ params }: PageProps<'/[lang]/fleet-and-equipment'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_fleet' }]}
        bulletKey="fleet_bullet"
        heading={{ textKey: 'fleet_heading' }}
      />
      <Suspense>
        <InfoSection
          id="our-fleet"
          params={params}
          headingKey="fleet_our_fleet_heading"
          bulletKey="fleet_our_fleet_bullet"
          descriptionKey="fleet_our_fleet_description"
        />
        <InfoSection
          id="equipment-sales"
          params={params}
          headingKey="fleet_equipment_sales_heading"
          bulletKey="fleet_equipment_sales_bullet"
          descriptionKey="fleet_equipment_sales_description"
        />
      </Suspense>
    </main>
  );
}
