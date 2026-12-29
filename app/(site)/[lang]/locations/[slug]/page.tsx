import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { pageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getCountry } from '@/sanity/lib/queries';
import { PageHeader, PageHeaderSkeleton } from '@/components/layout/page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/locations/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const country = await getCountry(slug);
  if (!country) return {};
  return pageMetadata({
    lang,
    path: `/locations/${slug}`,
    title: localize(country.name, lang),
    description: localize(country.summary, lang),
    image: country.image,
  });
}

async function CountryDetail({ params }: Pick<PageProps<'/[lang]/locations/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const country = await getCountry(slug);
  if (!country) notFound();

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[
          { textKey: 'nav_home', href: '/' },
          { textKey: 'nav_locations' },
          { text: localize(country.name, lang) },
        ]}
      />
    </main>
  );
}

export default function LocationPage(props: PageProps<'/[lang]/locations/[slug]'>) {
  return (
    <Suspense
      fallback={
        <main>
          <PageHeaderSkeleton crumbs={[{ text: '' }, { text: '' }, { text: '' }]} heading={false} />
        </main>
      }
    >
      <CountryDetail params={props.params} />
    </Suspense>
  );
}
