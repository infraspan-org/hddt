import type { Metadata } from 'next';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';
import { locales, type Locale } from './i18n';
import { splitImageUrl } from './image';
import { localeAlternates } from './routes';

export const DEFAULT_SITE_NAME = 'HDDT International';

// The format Open Graph expects
const ogLocales: Record<string, string> = { en: 'en_US', th: 'th_TH' };
const ogLocale = (locale: string) => ogLocales[locale] ?? 'en_US';

// Sanity serves the image cropped to the size Facebook, LINE, LinkedIn, etc. display
const shareImage = (url: string) => ({
  url: `${splitImageUrl(url).url}?w=1200&h=630&fit=crop&auto=format`,
  width: 1200,
  height: 630,
});

export async function siteDefaults(lang: string) {
  const siteText = await getSiteText();
  return {
    siteText,
    siteName: t(siteText, 'meta_site_name', lang, DEFAULT_SITE_NAME),
    description: t(siteText, 'meta_default_description', lang, '') || undefined,
    image: siteText?.share_image?.url ?? null,
  };
}

type PageMetadataOptions = {
  lang: string;
  // Locale-agnostic path such as "/projects" ("" for home)
  path: string;
  // Without the site name, which the layout's title template adds. Omit to show just the site name.
  title?: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article';
  // Locales where the page exists, for the hreflang links
  available?: readonly Locale[];
  publishedTime?: string;
};

// Title, description, canonical/hreflang links and the Open Graph/Twitter share preview for a page.
// Next merges metadata shallowly, so `openGraph`/`twitter` here replace the layout's in full.
export async function pageMetadata({
  lang,
  path,
  title,
  description,
  image,
  type = 'website',
  available = locales,
  publishedTime,
}: PageMetadataOptions): Promise<Metadata> {
  const defaults = await siteDefaults(lang);
  const fullTitle = title ? `${title} | ${defaults.siteName}` : defaults.siteName;
  const pageDescription = description || defaults.description;
  const pageImage = image || defaults.image;
  const images = pageImage ? [shareImage(pageImage)] : undefined;

  return {
    title: title || { absolute: defaults.siteName },
    description: pageDescription,
    alternates: localeAlternates(lang, path, available),
    openGraph: {
      type,
      title: fullTitle,
      description: pageDescription,
      url: `/${lang}${path}`,
      siteName: defaults.siteName,
      locale: ogLocale(lang),
      alternateLocale: available.filter((l) => l !== lang).map(ogLocale),
      images,
      ...(publishedTime && { publishedTime }),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description: pageDescription,
      images,
    },
  };
}

type FixedPage = 'home' | 'about_us' | 'projects' | 'news' | 'contact_us';

// Pages whose title and description are edited in Sanity under Site Texts > Search & sharing.
// The title falls back to the page heading, then to `fallbackTitle`, so a key is never shown.
export async function fixedPageMetadata(
  lang: string,
  page: FixedPage,
  path: string,
  fallback?: { headingKey: SiteTextKey; title: string }
): Promise<Metadata> {
  const { siteText } = await siteDefaults(lang);
  const heading = fallback ? t(siteText, fallback.headingKey, lang, fallback.title) : undefined;
  return pageMetadata({
    lang,
    path,
    title: t(siteText, `meta_${page}_title`, lang, '') || heading,
    description: t(siteText, `meta_${page}_description`, lang, '') || undefined,
  });
}
