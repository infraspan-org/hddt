import type { PortableTextBlock } from 'next-sanity';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { languages } from '../env';
import { sanityFetch } from './client';

export type Localized = Record<string, string | null> | null;

// Rich text per language. A string is content saved before the field became rich text.
export type LocalizedBlocks = Record<string, PortableTextBlock[] | string | null> | null;

export type NewsCategoryRef = { id: string; title: Localized; color: string | null };

export type NewsSummary = {
  _id: string;
  slug: string;
  title: Localized;
  excerpt: Localized;
  published_at: string;
  category: NewsCategoryRef | null;
  image: string | null;
};

export type NewsArticle = NewsSummary & {
  // Per language. Image blocks come with their `url`.
  body: LocalizedBlocks;
  gallery: { _key: string; url: string; caption: Localized }[] | null;
};

export type Project = {
  _id: string;
  slug: string;
  crossing_id: string | null;
  title: Localized;
  summary: Localized;
  year: number | null;
  // ISO 3166-1 alpha-2 code
  country: string | null;
  // The local operation (country document) that worked on it
  operationId: string | null;
  pipe_duct: string | null;
  // Metres
  length: number | null;
  ground_conditions: string[] | null;
  // Only fetched for a single project
  description?: LocalizedBlocks;
  gallery?: { _key: string; url: string; caption: Localized }[] | null;
  image: string | null;
};

export type Career = { _id: string; title: Localized; country: string | null; description: Localized };

export type Stats = { crossings: number; length: number; countries: number; locations: number };

// Lists never throw: if Sanity is down the page just shows no items instead of an error page
async function listOrEmpty<T>(label: string, fetch: () => Promise<T[] | null>): Promise<T[]> {
  try {
    return (await fetch()) ?? [];
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn(`Failed to load ${label} from Sanity`, error instanceof Error ? error.message : error);
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return [];
  }
}

export type AboutCapability = { _key: string; title: Localized; image: string | null; content: LocalizedBlocks };

export type AboutPage = {
  tabs: { _key: string; title: Localized; image: string | null; content: LocalizedBlocks }[] | null;
  // Up to three, in order. Also shown as the home page capability cards.
  capabilities: AboutCapability[] | null;
};

// GROQ for a `localized_blocks` field: each language's blocks, with `url` added to image blocks.
// A plain string (saved before the field became rich text) comes back as it is.
const localizedBlocks = (field: string) =>
  `{${languages
    .map(
      (l) =>
        `"${l.id}": coalesce(${field}.${l.id}[]{..., _type == "image" => {"url": asset->url + coalesce("#" + asset->metadata.lqip, "")}}, ${field}.${l.id})`
    )
    .join(', ')}}`;

// Never throws: if Sanity is down the page just shows no timeline
export async function getAboutPage(): Promise<AboutPage | null> {
  try {
    const page = await sanityFetch<AboutPage | null>(
      `*[_id == "site_text"][0]{
        "tabs": about_story[]{_key, title, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), "content": ${localizedBlocks('content')}},
        "capabilities": about_capabilities[0...3]{_key, title, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), "content": ${localizedBlocks('content')}}
      }`
    );
    return page;
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load About Us page from Sanity', error instanceof Error ? error.message : error);
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return null;
  }
}

export const getNewsList = () =>
  listOrEmpty('news', () =>
    sanityFetch<NewsSummary[] | null>(
      `*[_type == "news_post" && defined(slug.current)]
        | order(published_at desc)
        {_id, "slug": slug.current, title, excerpt, published_at, "category": category->{"id": _id, title, color}, "image": main_image.asset->url + coalesce("#" + main_image.asset->metadata.lqip, "")}`
    )
  );

export const getNewsArticle = (slug: string) =>
  sanityFetch<NewsArticle | null>(
    `*[_type == "news_post" && slug.current == $slug][0]{
        _id, "slug": slug.current, title, excerpt, published_at,
        "category": category->{"id": _id, title, color},
        "image": main_image.asset->url + coalesce("#" + main_image.asset->metadata.lqip, ""),
        "body": ${localizedBlocks('body')},
        "gallery": images[defined(asset)]{_key, "url": asset->url + coalesce("#" + asset->metadata.lqip, ""), caption}
      }`,
    { slug }
  );

// For the sitemap
export const getNewsForSitemap = () =>
  sanityFetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "news_post" && defined(slug.current)]
      {"slug": slug.current, "updatedAt": _updatedAt}`
  );

const projectFields = `_id, "slug": slug.current, crossing_id, title, summary, year, country, "operationId": operation._ref, pipe_duct, length,
  "image": main_image.asset->url + coalesce("#" + main_image.asset->metadata.lqip, ""),
  "ground_conditions": coalesce(ground_conditions, []) + coalesce(ground_conditions_other, [])`;

// Every project, newest first, or only the ones in this country (an ISO code such as "AU")
export const getProjects = (countryCode?: string) =>
  listOrEmpty('projects', () =>
    sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && ($country == "" || country == $country)]
        | order(year desc, _createdAt desc)
        {${projectFields}}`,
      { country: countryCode ?? '' }
    )
  );

// The projects featured on the Projects page, all countries combined
export const getProjectsPageFeatured = () =>
  listOrEmpty('featured projects', () =>
    sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && featured_on_projects_page == true]
        | order(year desc, _createdAt desc)[0...6]
        {${projectFields}}`
    )
  );

// The projects featured on one local operation's page (a country document id)
export const getOperationFeaturedProjects = (countryId: string) =>
  listOrEmpty('operation featured projects', () =>
    sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && featured_on_operation_page == true && operation._ref == $countryId]
        | order(year desc, _createdAt desc)[0...6]
        {${projectFields}}`,
      { countryId }
    )
  );

// The projects done by one of our local operations (a country document id)
export const getOperationProjects = (countryId: string) =>
  listOrEmpty('operation projects', () =>
    sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && operation._ref == $countryId]
        | order(year desc, _createdAt desc)
        {${projectFields}}`,
      { countryId }
    )
  );

export const getProject = (slug: string) =>
  sanityFetch<Project | null>(
    `*[_type == "project" && slug.current == $slug][0]{${projectFields}, "description": ${localizedBlocks('description')},
      "gallery": images[defined(asset)]{_key, "url": asset->url + coalesce("#" + asset->metadata.lqip, ""), caption}}`,
    { slug }
  );

// For the sitemap
export const getProjectsForSitemap = () =>
  sanityFetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "project" && defined(slug.current)]
      {"slug": slug.current, "updatedAt": _updatedAt}`
  );

// The projects marked as featured, for the home page. Never throws: if Sanity is down the section just shows no projects.
export async function getFeaturedProjects(): Promise<Project[]> {
  try {
    const projects = await sanityFetch<Project[] | null>(
      `*[_type == "project" && defined(slug.current) && featured == true]
        | order(year desc, _createdAt desc)[0...3]
        {${projectFields}}`
    );
    return projects ?? [];
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load featured projects from Sanity', error instanceof Error ? error.message : error);
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return [];
  }
}

export type Country = {
  _id: string;
  slug: string;
  name: Localized;
  // ISO 3166-1 alpha-2 code. Only set for map-only countries, to find their projects
  code: string | null;
  // False for a country that only has a marker on the map, for its projects
  hasPage: boolean;
  mapX: number | null;
  mapY: number | null;
  labelAbove: boolean | null;
  image: string | null;
  summary: Localized;
  content: LocalizedBlocks;
};

const countryFields = `_id, "slug": slug.current, name, code, "hasPage": has_page != false, "mapX": map_x, "mapY": map_y, "labelAbove": map_label_above,
  "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), summary, "content": ${localizedBlocks('content')}`;

// Every country with a marker on the map, including those without a location page
export const getMapCountries = () =>
  listOrEmpty('countries', async () => {
    const countries = await sanityFetch<Country[] | null>(
      `*[_type == "country" && defined(slug.current)] | order(order asc, name.en asc){${countryFields}}`
    );
    return countries;
  });

// Only the countries HDDT operates in, which have a location page
export const getCountries = async () => (await getMapCountries()).filter((country) => country.hasPage);

export async function getCountry(slug: string): Promise<Country | null> {
  const country = await sanityFetch<Country | null>(
    `*[_type == "country" && slug.current == $slug && has_page != false][0]{${countryFields}}`,
    { slug }
  );
  return country;
}

export const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

export type RegionalContact = {
  _id: string;
  name: Localized;
  address: string | null;
  email: string | null;
  people:
    | {
        _key: string;
        name: string;
        photo: string | null;
        position: Localized;
        nationality: string | null;
        phone: string | null;
      }[]
    | null;
  hours: Partial<Record<(typeof weekdays)[number], string | null>> | null;
};

// Countries with any contact details filled in, for the Contact Us page
export const getRegionalContacts = () =>
  listOrEmpty('regional contacts', () =>
    sanityFetch<RegionalContact[]>(
      `*[_type == "country" && (defined(contact_address) || defined(contact_email) || count(contact_people) > 0 || defined(contact_hours))]
        | order(order asc, name.en asc)
        {_id, name, "address": contact_address, "email": contact_email,
         "people": contact_people[]{_key, name, "photo": photo.asset->url, position, nationality, phone}, "hours": contact_hours}`
    )
  );
// The project each country shows in its map dialog
export const getCountryProjects = () =>
  listOrEmpty('country projects', () =>
    sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && featured_for_country == true]{${projectFields}}`
    )
  );

// For the sitemap
export const getCountriesForSitemap = () =>
  sanityFetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "country" && defined(slug.current) && has_page != false]{"slug": slug.current, "updatedAt": _updatedAt}`
  );

export type KeyPerson = { _id: string; name: string; role: Localized; bio: LocalizedBlocks; photo: string | null };

export const getKeyPersonnel = () =>
  listOrEmpty('key personnel', () =>
    sanityFetch<KeyPerson[]>(
      `*[_type == "key_personnel"] | order(order asc, _createdAt asc){_id, name, role, "bio": ${localizedBlocks('bio')}, "photo": photo.asset->url + coalesce("#" + photo.asset->metadata.lqip, "")}`
    )
  );

export type CorporateDownload = {
  _id: string;
  title: Localized;
  description: Localized;
  url: string;
  experience_register?: boolean | null;
};

export const getCorporateDownloads = () =>
  listOrEmpty('corporate downloads', () =>
    sanityFetch<CorporateDownload[]>(
      `*[_type == "corporate_download" && defined(file.asset)] | order(order asc, _createdAt asc){_id, title, description, experience_register, "url": file.asset->url + "?dl="}`
    )
  );

// The download marked as the experience register (shown on the Projects page), if any
export const getExperienceRegister = async () =>
  (await getCorporateDownloads()).find((file) => file.experience_register) ?? null;

export type Equipment = {
  _id: string;
  name: Localized;
  description: Localized;
  image: string | null;
  model: string | null;
  year: number | null;
  // Free text, e.g. "AUD 250,000" or "POA"
  price: string | null;
  specs: { _key: string; label: Localized; value: string }[] | null;
  for_sale: boolean | null;
  featured: boolean | null;
};

// Never throws: if Sanity is down the pages just show no equipment
export const getEquipment = () =>
  listOrEmpty('equipment', () =>
    sanityFetch<Equipment[]>(
      `*[_type == "equipment"] | order(order asc, _createdAt asc){_id, name, description, model, year, price, for_sale, featured, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), specs[]{_key, label, value}}`
    )
  );

export const getCareers = () =>
  listOrEmpty('careers', () =>
    sanityFetch<Career[]>(`*[_type == "career"] | order(_createdAt desc){_id, title, country, description}`)
  );

// Totals for the home page numbers. Never throws: if Sanity is down they show as zero.
export async function getStats(): Promise<Stats> {
  try {
    const [totals, countries] = await Promise.all([
      sanityFetch<Pick<Stats, 'crossings' | 'length' | 'countries'> | null>(
        `{
          "crossings": count(*[_type == "project"]),
          "length": math::sum(*[_type == "project" && defined(length)].length),
          "countries": count(array::unique(*[_type == "project" && defined(country)].country))
        }`
      ),
      getCountries(),
    ]);
    return {
      crossings: totals?.crossings ?? 0,
      length: totals?.length ?? 0,
      countries: totals?.countries ?? 0,
      locations: countries.length,
    };
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load the numbers from Sanity', error instanceof Error ? error.message : error);
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return { crossings: 0, length: 0, countries: 0, locations: 0 };
  }
}
