import type { SiteTextKey } from '@/sanity/lib/siteText';

// Keep in sync with the category options in sanity/schemaTypes/news_post.ts
export const categoryKeys = {
  hdd_crossings: 'news_category_hdd_crossings',
  hddt_social: 'news_category_hddt_social',
} as const satisfies Record<string, SiteTextKey>;

export type NewsCategory = keyof typeof categoryKeys;

// Chakra colour palette of each category badge
export const categoryPalettes: Record<NewsCategory, string> = { hdd_crossings: 'orange', hddt_social: 'blue' };

// e.g. "18 December 2026"; th-th uses Thai month names and the Buddhist year
export const formatNewsDate = (lang: string, date: string) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(date)
  );

// Layout of the other countries' news links in the page header, shared with its loading skeleton
export const countryLinksLayout = {
  direction: { base: 'column', sm: 'row' },
  gap: { base: 2, sm: 6 },
  mt: '6',
} as const;
