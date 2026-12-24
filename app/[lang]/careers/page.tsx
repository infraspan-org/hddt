import { Card, Grid, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { pageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getCareers } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/careers'>): Promise<Metadata> {
  const { lang } = await params;
  const siteText = await getSiteText();
  return pageMetadata({ lang, path: '/careers', title: t(siteText, 'careers_heading', lang) });
}

async function CareerList({ params }: Pick<PageProps<'/[lang]/careers'>, 'params'>) {
  const { lang } = await params;
  const [siteText, careers] = await Promise.all([getSiteText(), getCareers()]);
  if (careers.length === 0) return <Text>{t(siteText, 'careers_empty', lang)}</Text>;
  return (
    <Grid gap="6" templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }}>
      {careers.map((career) => (
        <Card.Root key={career._id}>
          <Card.Body gap="3">
            {career.country && (
              <Text fontSize="xs" fontWeight="bold" textTransform="uppercase">
                {countryName(career.country, lang)}
              </Text>
            )}
            <Card.Title asChild fontSize="2xl" fontWeight="bold">
              <h2>{localize(career.title, lang)}</h2>
            </Card.Title>
            <Text color="fg.muted" whiteSpace="pre-line">
              {localize(career.description, lang)}
            </Text>
          </Card.Body>
        </Card.Root>
      ))}
    </Grid>
  );
}

export default function CareersPage({ params }: PageProps<'/[lang]/careers'>) {
  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_careers' }]}
        bulletKey="careers_bullet"
        heading={{ textKey: 'careers_heading' }}
      />
      <Section reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense>
          <CareerList params={params} />
        </Suspense>
      </Section>
    </main>
  );
}
