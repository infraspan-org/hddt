import { unstable_rethrow } from 'next/navigation';
import { cache } from 'react';
import { toLanguageId } from '../env';
import { marketOf } from '@/lib/i18n';
import { sanityFetch } from './client';

// Keep in sync with the field names in sanity/schemaTypes/site_text.ts
export type SiteTextKey =
  | 'nav_home'
  | 'nav_about_us'
  | 'nav_projects'
  | 'nav_contact_us'
  | 'nav_news'
  | 'nav_locations'
  | 'nav_menu'
  | 'nav_settings'
  | 'nav_settings_theme'
  | 'nav_settings_light'
  | 'nav_settings_dark'
  | 'nav_settings_language'
  | 'footer_brand_text'
  | 'footer_company_name'
  | 'footer_explore_heading'
  | 'footer_operations_heading'
  | 'footer_australia'
  | 'footer_thailand'
  | 'footer_guyana'
  | 'location_bar_current_site'
  | 'location_bar_detected'
  | 'location_bar_proceed'
  | 'location_bar_go'
  | 'location_bar_select_label'
  | 'location_bar_dismiss'
  | 'projects_heading'
  | 'contact_us_heading'
  | 'gallery_heading'
  | 'news_heading';

type LocalizedValue = Partial<Record<string, string | null>> & {
  market_overrides?: Partial<Record<string, Partial<Record<string, string | null>> | null>> | null;
};

export type SiteText = Partial<Record<SiteTextKey, LocalizedValue | null>> | null;

// Deduped per request, so the nav and the page share one fetch.
// On failure the page still renders, showing the keys instead of text.
export const getSiteText = cache(() =>
  sanityFetch<SiteText>(`*[_id == "site_text"][0]`).catch((error) => {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.error('Failed to load site text from Sanity', error);
    return null;
  })
);

// The text for the route locale (the country's own wording first), or the key itself when it hasn't been filled in
export function t(siteText: SiteText | undefined, key: SiteTextKey, locale: string): string {
  const value = siteText?.[key];
  const language = toLanguageId(locale);
  const override = value?.market_overrides?.[marketOf(locale)]?.[language];
  return override || (value?.[language] as string | null | undefined) || key;
}
