import { cacheLife, cacheTag } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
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
  | 'hero_bullet'
  | 'hero_heading'
  | 'hero_primary_button'
  | 'hero_secondary_button'
  | 'hero_image_alt'
  | 'about_bullet'
  | 'about_heading'
  | 'about_description'
  | 'about_button'
  | 'capabilities_bullet'
  | 'capabilities_heading'
  | 'capabilities_link'
  | 'specialties_bullet'
  | 'specialties_heading'
  | `specialty_${1 | 2 | 3}_title`
  | 'home_projects_bullet'
  | 'home_projects_heading'
  | 'home_projects_button'
  | 'home_projects_card_link'
  | 'home_locations_bullet'
  | 'home_locations_heading'
  | 'home_locations_map_label'
  | 'home_locations_region'
  | 'home_locations_you_are_here'
  | 'home_news_bullet'
  | 'home_news_heading'
  | 'home_news_button'
  | 'home_contact_us_bullet'
  | 'home_contact_us_heading'
  | 'home_contact_us_button'
  | 'projects_heading'
  | 'contact_us_heading'
  | 'news_heading'
  | 'news_page_heading'
  | 'news_filter_label'
  | 'news_filter_all'
  | 'news_category_hdd_crossings'
  | 'news_category_hddt_social'
  | 'news_go_australia'
  | 'news_go_thailand'
  | 'news_go_guyana'
  | 'news_showing_count'
  | 'news_card_link'
  | 'news_show_more'
  | 'news_empty'
  | 'news_back_link'
  | 'news_gallery_label'
  | 'news_gallery_previous'
  | 'news_gallery_next'
  | 'news_leave_title'
  | 'news_leave_description'
  | 'news_leave_cancel'
  | 'news_leave_confirm'
  | 'news_copy_link'
  | 'news_copy_link_success'
  | 'news_copy_link_error'
  | 'meta_site_name'
  | 'meta_default_description'
  | `meta_${'home' | 'about_us' | 'projects' | 'news' | 'contact_us'}_${'title' | 'description'}`;

type LocalizedValue = Partial<Record<string, string | null>> & {
  market_overrides?: Partial<Record<string, Partial<Record<string, string | null>> | null>> | null;
};

export type SiteText =
  | (Partial<Record<SiteTextKey, LocalizedValue | null>> & {
      hero_image?: { url: string } | null;
      hero_country_logos?: { market: string | null; url: string | null }[] | null;
      specialties_image?: { url: string } | null;
      share_image?: { url: string } | null;
    })
  | null;

// Cached across requests and built into the prerendered pages, so visitors never wait for it.
// The Sanity webhook (app/api/revalidate) refreshes it through the 'sanity' tag.
// Errors aren't cached, so a failed fetch is retried on the next request.
async function fetchSiteText() {
  'use cache';
  cacheLife('max');
  cacheTag('sanity');
  return sanityFetch<SiteText>(`*[_id == "site_text"][0]{
    ...,
    "hero_image": hero_image{ "url": asset->url },
    "hero_country_logos": hero_country_logos[]{ market, "url": logo.asset->url },
    "specialties_image": specialties_image{ "url": asset->url },
    "share_image": share_image{ "url": asset->url }
  }`);
}

// Deduped per request, so the nav and the page share one fetch.
// On failure the page still renders, showing the keys instead of text.
export const getSiteText = cache(() =>
  fetchSiteText().catch(async (error) => {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.error('Failed to load site text from Sanity', error);
    // During a prerender this never resolves, so the failure isn't built into the page and the
    // text is fetched again on each request instead (behind the loading screen)
    await connection();
    return null;
  })
);

// The text for the route locale (the country's own wording first), or `fallback` (the key itself by default)
// when it hasn't been filled in
export function t(siteText: SiteText | undefined, key: SiteTextKey, locale: string, fallback: string = key): string {
  const value = siteText?.[key];
  const language = toLanguageId(locale);
  const override = value?.market_overrides?.[marketOf(locale)]?.[language];
  return override || (value?.[language] as string | null | undefined) || fallback;
}
