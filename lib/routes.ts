import type { Metadata } from 'next';
import type { SiteTextKey } from '@/sanity/lib/siteText';
import { contactPath } from './contact/categories';
import { defaultLocale, locales, type Locale } from './i18n';

export const SITE_ORIGIN = 'https://hddt.co';

type NavChild = { href: string; key: SiteTextKey };
export type NavEntry =
  | { key: SiteTextKey; href: string; children?: undefined }
  | { key: SiteTextKey; href?: undefined; children: readonly NavChild[] };

// In display order. `key` is the Site texts field in Sanity that holds the label.
// The Locations dropdown (`nav_locations`) is filled from the country documents.
export const navEntries: readonly NavEntry[] = [
  { key: 'nav_locations', children: [] },
  { key: 'nav_capabilities', href: '/capabilities' },
  {
    key: 'nav_projects',
    children: [
      { key: 'nav_projects_featured', href: '/projects' },
      { key: 'nav_projects_all', href: '/projects#all-projects' },
    ],
  },
  {
    key: 'nav_fleet',
    children: [
      { key: 'nav_fleet_our_fleet', href: '/fleet-and-equipment#our-fleet' },
      { key: 'nav_fleet_equipment_sales', href: '/fleet-and-equipment#equipment-sales' },
    ],
  },
  { key: 'nav_careers', href: contactPath('careers') },
  {
    key: 'nav_about_us',
    children: [
      { key: 'nav_about_us_overview', href: '/about-us' },
      { key: 'nav_key_personnel', href: '/about-us#key-personnel' },
      { key: 'nav_corporate_downloads', href: '/about-us#corporate-downloads' },
    ],
  },
  { key: 'nav_news', href: '/news' },
  { key: 'nav_contact_us', href: '/contact-us' },
];

// Footer links: every page once
export const navItems: readonly NavChild[] = [
  { key: 'nav_capabilities', href: '/capabilities' },
  { key: 'nav_projects', href: '/projects' },
  { key: 'nav_fleet', href: '/fleet-and-equipment' },
  { key: 'nav_careers', href: contactPath('careers') },
  { key: 'nav_about_us', href: '/about-us' },
  { key: 'nav_news', href: '/news' },
  { key: 'nav_contact_us', href: '/contact-us' },
];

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

// Maps a path on the old hddthailand.com site to the new locale-agnostic path.
// Query strings are dropped for news (old `blog`/`blogcategory` params have no equivalent).
export function mapLegacyPath(pathname: string): { path: string; keepQuery: boolean } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const article = clean.match(/^\/hddt-news\/f\/([^/]+)$/);
  if (article) return { path: `/news/${article[1]}`, keepQuery: false };
  if (clean === '/hddt-news') return { path: '/news', keepQuery: false };
  if (['/projects', '/contact-us'].includes(clean)) {
    return { path: clean, keepQuery: true };
  }
  // Unknown legacy URL: land on the locale home rather than a 404
  return { path: '', keepQuery: false };
}
