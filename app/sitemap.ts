import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/routes';
import { getCountriesForSitemap, getNewsForSitemap, getProjectsForSitemap } from '@/sanity/lib/queries';

const paths = [
  '',
  '/about-us',
  '/capabilities',
  '/fleet-and-equipment',
  '/careers',
  '/projects',
  '/contact-us',
  '/news',
];

type Doc = { slug: string; updatedAt?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = (path: string, lastModified?: string) =>
    locales.map((lang) => ({
      url: `${SITE_ORIGIN}/${lang}${path}`,
      ...(lastModified && { lastModified }),
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${SITE_ORIGIN}/${l}${path}`])),
      },
    }));
  const documentPages = (base: string, docs: Doc[]) =>
    docs.flatMap((doc) => entries(`${base}/${doc.slug}`, doc.updatedAt));

  const [posts, projects, countries] = await Promise.all([
    getNewsForSitemap(),
    getProjectsForSitemap(),
    getCountriesForSitemap(),
  ]);

  return [
    ...paths.flatMap((path) => entries(path)),
    ...documentPages('/locations', countries ?? []),
    ...documentPages('/news', posts ?? []),
    ...documentPages('/projects', projects ?? []),
  ];
}
