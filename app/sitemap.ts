import type { MetadataRoute } from 'next';
import { locales, marketOf } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/routes';
import { getNewsForSitemap, getProjectsForSitemap } from '@/sanity/lib/queries';

const paths = ['', '/about-us', '/projects', '/contact-us', '/news'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = paths.flatMap((path) =>
    locales.map((lang) => ({
      url: `${SITE_ORIGIN}/${lang}${path}`,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${SITE_ORIGIN}/${l}${path}`])),
      },
    }))
  );

  // Articles and projects are listed only under the locales of the markets they're published for
  const documentPages = (path: string, docs: { slug: string; markets: string[] | null; updatedAt: string }[]) =>
    docs.flatMap((doc) => {
      const available = locales.filter((l) => doc.markets?.includes(marketOf(l)));
      return available.map((lang) => ({
        url: `${SITE_ORIGIN}/${lang}${path}/${doc.slug}`,
        lastModified: doc.updatedAt,
        alternates: {
          languages: Object.fromEntries(available.map((l) => [l, `${SITE_ORIGIN}/${l}${path}/${doc.slug}`])),
        },
      }));
    });
  const [posts, projects] = await Promise.all([getNewsForSitemap(), getProjectsForSitemap()]);

  return [...pages, ...documentPages('/news', posts ?? []), ...documentPages('/projects', projects ?? [])];
}
