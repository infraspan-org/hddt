import type { MetadataRoute } from "next";
import { locales, marketOf } from "@/lib/i18n";
import { SITE_ORIGIN } from "@/lib/routes";
import { getNewsForSitemap } from "@/sanity/lib/queries";

const paths = ["", "/projects", "/contact-us", "/gallery", "/news"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = paths.flatMap((path) =>
    locales.map((lang) => ({
      url: `${SITE_ORIGIN}/${lang}${path}`,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${SITE_ORIGIN}/${l}${path}`]),
        ),
      },
    })),
  );

  // Articles are listed only under the locales of the markets they're published for
  const posts = (await getNewsForSitemap()) ?? [];
  const articles = posts.flatMap((post) => {
    const available = locales.filter((l) => post.markets?.includes(marketOf(l)));
    return available.map((lang) => ({
      url: `${SITE_ORIGIN}/${lang}/news/${post.slug}`,
      lastModified: post.updatedAt,
      alternates: {
        languages: Object.fromEntries(
          available.map((l) => [l, `${SITE_ORIGIN}/${l}/news/${post.slug}`]),
        ),
      },
    }));
  });

  return [...pages, ...articles];
}
