import { cacheLife, cacheTag } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { toLanguageId } from '../env';
import { sanityFetch } from './client';

// Keep in sync with the field names in sanity/schemaTypes/site_text.ts
export type SiteTextKey =
  | 'nav_home'
  | 'nav_about_us'
  | 'nav_about_us_overview'
  | 'nav_key_personnel'
  | 'nav_corporate_downloads'
  | 'nav_capabilities'
  | 'nav_projects'
  | 'nav_projects_featured'
  | 'nav_projects_all'
  | 'nav_fleet'
  | 'nav_fleet_our_fleet'
  | 'nav_fleet_equipment_sales'
  | 'nav_careers'
  | 'nav_contact_us'
  | 'nav_news'
  | 'nav_locations'
  | 'nav_menu'
  | 'nav_main_label'
  | 'nav_settings'
  | 'nav_settings_theme'
  | 'nav_settings_light'
  | 'nav_settings_dark'
  | 'nav_settings_system'
  | 'nav_settings_language'
  | 'footer_brand_text'
  | 'footer_company_name'
  | 'footer_explore_heading'
  | 'footer_nav_label'
  | 'footer_operations_heading'
  | `footer_staff_${'heading' | 'studio_link'}`
  | `common_${'previous' | 'next' | 'close' | 'gallery_label' | 'loading' | 'list_end' | 'back_to_top'}`
  | `common_copy_link${'' | '_success' | '_error'}`
  | 'hero_heading'
  | 'hero_subheading'
  | 'hero_primary_button'
  | 'hero_projects_button'
  | 'about_heading'
  | 'about_description'
  | 'about_button'
  | 'capabilities_heading'
  | 'home_capabilities_heading'
  | 'home_capabilities_button'
  | 'home_fleet_heading'
  | 'home_fleet_button'
  | 'fleet_enquire_button'
  | `fleet_card_${'select' | 'selected'}`
  | 'fleet_selected'
  | 'home_projects_heading'
  | 'home_projects_button'
  | 'home_locations_heading'
  | 'home_locations_map_label'
  | 'home_locations_visit'
  | 'home_locations_legend_operations'
  | 'home_locations_legend_projects'
  | 'home_locations_project_label'
  | 'home_locations_close'
  | 'home_news_heading'
  | 'home_news_button'
  | 'home_contact_us_heading'
  | 'home_contact_us_text'
  | 'home_contact_us_button'
  | 'stats_length_unit'
  | `stats_${'crossings' | 'length' | 'countries' | 'locations'}_label`
  | 'home_careers_card_heading'
  | 'home_careers_card_subtext'
  | 'home_careers_button'
  | 'projects_heading'
  | 'projects_featured_heading'
  | 'projects_all_heading'
  | 'projects_back_to_all'
  | 'news_back_to_all'
  | 'projects_card_link'
  | 'projects_experience_register_download'
  | `projects_label_${'crossing_id' | 'title' | 'year' | 'country' | 'pipe_duct' | 'length' | 'ground_conditions'}`
  | 'projects_empty'
  | `projects_filter_${'search' | 'search_placeholder' | 'min_length' | 'all' | 'ground_placeholder' | 'reset' | 'button' | 'save'}`
  | `projects_table_${'actions' | 'caption' | 'pagination' | 'page' | 'range'}`
  | 'projects_no_match'
  | 'projects_featured_empty'
  | 'about_key_personnel_empty'
  | 'about_downloads_empty'
  | 'capabilities_empty'
  | 'fleet_our_fleet_empty'
  | 'fleet_sales_empty'
  | 'projects_filter_min_length_placeholder'
  | 'projects_filter_ground_selected'
  | 'projects_filter_ground_open'
  | 'projects_filter_ground_clear'
  | 'projects_filter_ground_remove'
  | 'projects_filter_ground_no_results'
  | 'projects_filter_ground_results'
  | 'fleet_heading'
  | `fleet_${'our_fleet' | 'equipment_sales'}_${'heading' | 'description'}`
  | 'careers_heading'
  | 'careers_empty'
  | 'about_key_personnel_heading'
  | 'about_key_personnel_description'
  | 'about_downloads_heading'
  | 'about_downloads_description'
  | 'contact_us_heading'
  | `contact_${'form' | 'regions'}_${'heading' | 'description'}`
  | `contact_category_${'project' | 'tender' | 'careers' | 'equipment_sales' | 'general'}`
  | `contact_label_${'category' | 'name' | 'email' | 'phone' | 'country' | 'equipment' | 'message'}`
  | `contact_placeholder_${'category' | 'country'}`
  | 'contact_submit'
  | `contact_error_${'required' | 'email' | 'captcha' | 'equipment'}`
  | `contact_toast_${'success' | 'error'}_${'title' | 'description'}`
  | 'contact_toast_captcha_error'
  | `contact_attachments_${'label' | 'dropzone' | 'hint' | 'error' | 'remove'}`
  | 'contact_regions_empty'
  | 'contact_hours_heading'
  | 'contact_hours_closed'
  | `contact_email_${'subject' | 'heading' | 'body' | 'summary_heading' | 'footer'}`
  | 'news_heading'
  | 'news_filter_label'
  | 'news_filter_all'
  | 'news_card_link'
  | 'news_empty'
  | 'error_404_title'
  | 'error_home_button'
  | 'meta_site_name'
  | 'meta_default_description'
  | `meta_${'home' | 'about_us' | 'projects' | 'news' | 'contact_us'}_${'title' | 'description'}`;

type LocalizedValue = Partial<Record<string, string | null>>;

export type SiteText = Partial<Record<SiteTextKey, LocalizedValue | null>> & {
  hero_image?: { url: string } | null;
  hero_video_playback_id?: string | null;
  about_image?: { url: string } | null;
  home_careers_image?: { url: string } | null;
  share_image?: { url: string } | null;
  // Same in every language, so plain strings rather than localized values
  footer_facebook_url?: string | null;
  footer_linkedin_url?: string | null;
  footer_x_url?: string | null;
};

// Cached across requests and built into the prerendered pages, so visitors never wait for it.
// The Sanity webhook (app/api/revalidate) refreshes it through the 'sanity' tag.
// Errors aren't cached, so a failed fetch is retried on the next request.
async function fetchSiteText() {
  'use cache';
  cacheLife('max');
  cacheTag('sanity');
  const siteText = await sanityFetch<SiteText | null>(`*[_id == "site_text"][0]{
    ...,
    "about_story": null,
    "about_capabilities": null,
    "hero_video_playback_id": hero_video.asset->playbackId,
    "hero_image": hero_image{ "url": asset->url + coalesce("#" + asset->metadata.lqip, "") },
    "about_image": about_image{ "url": asset->url + coalesce("#" + asset->metadata.lqip, "") },
    "home_careers_image": home_careers_image{ "url": asset->url + coalesce("#" + asset->metadata.lqip, "") },
    "share_image": share_image{ "url": asset->url }
  }`);
  if (siteText) return siteText;
  // In `next dev` the page renders with the keys, to check the layout without Sanity
  if (process.env.NODE_ENV === 'development') return {};
  throw new Error('The Site texts document is missing in Sanity');
}

// Deduped per request, so the nav and the page share one fetch.
// The site can't render without its texts, so a failure shows Next.js's 500 page (the keys in `next dev`).
export const getSiteText = cache(() =>
  fetchSiteText().catch(async (error): Promise<SiteText> => {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.error('Failed to load site text from Sanity', error);
    if (process.env.NODE_ENV === 'development') return {};
    // During a prerender this never resolves, so the failure isn't built into the page (or fails the
    // build) and the text is fetched again on each request instead
    await connection();
    throw error;
  })
);

// The text for the route locale, or the key itself when it hasn't been filled in
// `siteText` is undefined while a skeleton renders the same component.
export function t(siteText: SiteText | undefined, key: SiteTextKey, locale: string): string {
  return siteText?.[key]?.[toLanguageId(locale)] || key;
}

// For optional texts that the page leaves out (or replaces with its own default) when they're empty
export function optionalText(siteText: SiteText | undefined, key: SiteTextKey, locale: string): string {
  return siteText?.[key]?.[toLanguageId(locale)] || '';
}
