import type { Metadata } from 'next';
import { defaultLocale, locales, marketOf, type Locale } from './i18n';

export const SITE_ORIGIN = 'https://hddt.co';

export const contactNavItem = { href: '/contact-us', key: 'nav_contact_us' } as const;

// `key` is the Site text field in Sanity that holds the link label
export const navItems = [
  { href: '', key: 'nav_home' },
  { href: '/about-us', key: 'nav_about_us' },
  { href: '/projects', key: 'nav_projects' },
  { href: '/news', key: 'nav_news' },
  contactNavItem,
] as const;

// Country sites linked from the footer. `key` is the Site text field that holds the label.
export const operationItems = [
  { country: 'AU', key: 'footer_australia' },
  { country: 'TH', key: 'footer_thailand' },
  { country: 'GY', key: 'footer_guyana' },
] as const;

// Canonical + hreflang alternates for a locale-agnostic path such as "/projects".
// `available` limits the alternates to locales where the page actually exists.
export function localeAlternates(
  lang: string,
  path: string,
  available: readonly Locale[] = locales
): Metadata['alternates'] {
  const fallback = available.includes(defaultLocale) ? defaultLocale : available[0];
  return {
    canonical: `/${lang}${path}`,
    languages: {
      ...Object.fromEntries(available.map((l) => [l, `/${l}${path}`])),
      'x-default': `/${fallback}${path}`,
    },
  };
}

export const localesForMarkets = (markets: readonly string[] | null | undefined) =>
  locales.filter((l) => markets?.includes(marketOf(l)));

// Maps a path on the old hddthailand.com site to the new locale-agnostic path.
// Query strings are dropped for news (old `blog`/`blogcategory` params have no equivalent).
export function mapLegacyPath(pathname: string): { path: string; keepQuery: boolean } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const article = clean.match(/^\/hddt-news\/f\/([^/]+)$/);
  if (article) return { path: `/news/${article[1]}`, keepQuery: false };
  if (clean === '/hddt-news') return { path: '/news', keepQuery: false };
  if (['/projects', '/contact-us', '/gallery'].includes(clean)) {
    return { path: clean, keepQuery: true };
  }
  // Unknown legacy URL: land on the locale home rather than a 404
  return { path: '', keepQuery: false };
}
