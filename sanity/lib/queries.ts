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
    if (process.env.NODE_ENV === 'development') return [];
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

export const sampleImage = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`
  )}`;

const devSampleBlock = (key: string, text: string, style = 'normal', listItem?: 'bullet') => ({
  _type: 'block' as const,
  _key: key,
  style,
  ...(listItem && { listItem, level: 1 }),
  markDefs: [],
  children: [{ _type: 'span' as const, _key: `${key}-span`, marks: [], text }],
});

// Only used by `next dev` when Sanity isn't set up or can't be reached, so the page can still be developed offline
const devSampleAboutPage = (): AboutPage => ({
  tabs: ['Our mission', 'Our people', 'Our safety', 'Our history'].map((title, i) => ({
    _key: `dev-sample-${i + 1}`,
    title: { en: title },
    image: sampleImage(
      ['#0f766e', '#b45309', '#1d4ed8', '#7e22ce'][i],
      ['#134e4a', '#78350f', '#1e3a8a', '#581c87'][i]
    ),
    content: {
      en: [
        devSampleBlock(
          `tab-${i + 1}-p1`,
          `Sample text for "${title}". Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`
        ),
        devSampleBlock(
          `tab-${i + 1}-p2`,
          'A second sample paragraph. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
        ),
      ],
    },
  })),
  capabilities: [1, 2, 3].map((n) => ({
    _key: `dev-sample-${n}`,
    title: { en: `Sample capability ${n}` },
    image: sampleImage(['#0f766e', '#b45309', '#1d4ed8'][n - 1], ['#134e4a', '#78350f', '#1e3a8a'][n - 1]),
    content: {
      en: [
        devSampleBlock(
          `capability-${n}-p1`,
          `Sample details for capability ${n}. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.`
        ),
        devSampleBlock(`capability-${n}-li1`, 'First sample point', 'normal', 'bullet'),
        devSampleBlock(`capability-${n}-li2`, 'Second sample point', 'normal', 'bullet'),
        devSampleBlock(
          `capability-${n}-p2`,
          'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'
        ),
      ],
    },
  })),
});

// Never throws: if Sanity is down the page just shows no timeline
export async function getAboutPage(): Promise<AboutPage | null> {
  try {
    const page = await sanityFetch<AboutPage | null>(
      `*[_id == "site_text"][0]{
        "tabs": about_story[]{_key, title, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), "content": ${localizedBlocks('content')}},
        "capabilities": about_capabilities[0...3]{_key, title, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), "content": ${localizedBlocks('content')}}
      }`
    );
    return page ?? (process.env.NODE_ENV === 'development' ? devSampleAboutPage() : null);
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load About Us page from Sanity', error instanceof Error ? error.message : error);
    if (process.env.NODE_ENV === 'development') return devSampleAboutPage();
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return null;
  }
}

const devSampleBody = (n: number) => [
  devSampleBlock(
    `${n}-p1`,
    'Sample article body. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'
  ),
  devSampleBlock(
    `${n}-p2`,
    'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.'
  ),
  devSampleBlock(`${n}-h2`, 'A sample subheading', 'h2'),
  devSampleBlock(
    `${n}-p3`,
    'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.'
  ),
  devSampleBlock(`${n}-li1`, 'First sample point', 'normal', 'bullet'),
  devSampleBlock(`${n}-li2`, 'Second sample point', 'normal', 'bullet'),
  devSampleBlock(
    `${n}-p4`,
    'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.'
  ),
];

const devSampleGallery = (n: number) =>
  (
    [
      ['#0f766e', '#134e4a', 'Rig set up on the northern bank'],
      ['#b45309', '#78350f', 'Pulling the pipe string through the bore'],
      ['#1d4ed8', '#1e3a8a', 'The crew after completing the crossing'],
      ['#7c3aed', '#4c1d95', 'Site restored after the works'],
    ] as const
  ).map(([from, to, caption], i) => ({
    _key: `dev-sample-gallery-${n}-${i + 1}`,
    url: sampleImage(from, to),
    caption: { en: caption, th: `(TH) ${caption}` },
  }));

const devCategories = {
  hdd_crossings: { id: 'dev-category-crossings', title: { en: 'HDD Crossings' }, color: 'orange' },
  hddt_social: { id: 'dev-category-social', title: { en: 'HDDT Social' }, color: 'blue' },
} satisfies Record<string, NewsCategoryRef>;

// Only used by `next dev` (Sanity isn't called there, or can't be reached), so the News pages can be developed offline
const devSampleNews = (): NewsArticle[] =>
  (
    [
      ['Crossing completed beneath the river ahead of schedule', 'hdd_crossings', '2026-12-18', ['#0f766e', '#134e4a']],
      ['Team celebrates a year without lost-time injuries', 'hddt_social', '2026-12-02', ['#b45309', '#78350f']],
      ['New maxi rig joins the fleet for long-distance bores', 'hdd_crossings', '2026-11-20', ['#1d4ed8', '#1e3a8a']],
      ['Community day: crews volunteer at the local school', 'hddt_social', '2026-11-05', ['#7c3aed', '#4c1d95']],
      [
        'Pipeline crossing under a major highway, a long title to check how the card wraps',
        'hdd_crossings',
        '2026-10-14',
        ['#be123c', '#881337'],
      ],
      ['Annual safety awards night', 'hddt_social', '2026-09-28', ['#15803d', '#14532d']],
      [
        'Telecom conduit installed across wetland without surface disturbance',
        'hdd_crossings',
        '2026-09-09',
        ['#0369a1', '#0c4a6e'],
      ],
    ] as const
  ).map(([title, category, date, [from, to]], i) => ({
    _id: `dev-sample-news-${i + 1}`,
    slug: `sample-news-${i + 1}`,
    title: { en: title, th: `(TH) ${title}` },
    excerpt: { en: `Sample excerpt for "${title}". Lorem ipsum dolor sit amet, consectetur adipiscing elit.` },
    published_at: `${date}T00:00:00Z`,
    category: devCategories[category],
    image: i === 3 ? null : sampleImage(from, to),
    body: { en: devSampleBody(i + 1) },
    // The second post has no gallery, to check the page without one
    gallery: i === 1 ? null : devSampleGallery(i + 1),
  }));

const devNewsFallback = <T>(value: T | null, sample: () => T): T | null =>
  value ?? (process.env.NODE_ENV === 'development' ? sample() : null);

export const getNewsList = () =>
  listOrEmpty('news', async () =>
    devNewsFallback<NewsSummary[]>(
      await sanityFetch<NewsSummary[] | null>(
        `*[_type == "news_post" && defined(slug.current)]
        | order(published_at desc)
        {_id, "slug": slug.current, title, excerpt, published_at, "category": category->{"id": _id, title, color}, "image": main_image.asset->url + coalesce("#" + main_image.asset->metadata.lqip, "")}`
      ),
      () => devSampleNews()
    )
  );

export const getNewsArticle = async (slug: string) =>
  devNewsFallback(
    await sanityFetch<NewsArticle | null>(
      `*[_type == "news_post" && slug.current == $slug][0]{
        _id, "slug": slug.current, title, excerpt, published_at,
        "category": category->{"id": _id, title, color},
        "image": main_image.asset->url + coalesce("#" + main_image.asset->metadata.lqip, ""),
        "body": ${localizedBlocks('body')},
        "gallery": images[defined(asset)]{_key, "url": asset->url + coalesce("#" + asset->metadata.lqip, ""), caption}
      }`,
      { slug }
    ),
    () => devSampleNews().find((post) => post.slug === slug) ?? null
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

// In `next dev` only: sample data when Sanity has none
const devOr = <T>(list: T[], sample: () => T[]): T[] =>
  list.length === 0 && process.env.NODE_ENV === 'development' ? sample() : list;

// Every project, newest first, or only the ones in this country (an ISO code such as "AU")
export const getProjects = async (countryCode?: string) =>
  devOr(
    await listOrEmpty('projects', () =>
      sanityFetch<Project[]>(
        `*[_type == "project" && defined(slug.current) && ($country == "" || country == $country)]
        | order(year desc, _createdAt desc)
        {${projectFields}}`,
        { country: countryCode ?? '' }
      )
    ),
    () => devSampleProjectList().filter((project) => !countryCode || project.country === countryCode)
  );

// The projects featured on the Projects page, all countries combined
export const getProjectsPageFeatured = async () =>
  devOr(
    await listOrEmpty('featured projects', () =>
      sanityFetch<Project[]>(
        `*[_type == "project" && defined(slug.current) && featured_on_projects_page == true]
        | order(year desc, _createdAt desc)[0...6]
        {${projectFields}}`
      )
    ),
    () => devSampleProjects()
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

export const getProject = async (slug: string) => {
  const project = await sanityFetch<Project | null>(
    `*[_type == "project" && slug.current == $slug][0]{${projectFields}, "description": ${localizedBlocks('description')},
      "gallery": images[defined(asset)]{_key, "url": asset->url + coalesce("#" + asset->metadata.lqip, ""), caption}}`,
    { slug }
  );
  if (project || process.env.NODE_ENV !== 'development') return project;
  const index = devSampleProjects().findIndex((sample) => sample.slug === slug);
  if (index < 0) return null;
  return {
    ...devSampleProjects()[index],
    description: { en: devSampleBody(index + 1) },
    // The second sample has no gallery, to check the page without one
    gallery: index === 1 ? null : devSampleGallery(index + 1),
  };
};

// For the sitemap
export const getProjectsForSitemap = () =>
  sanityFetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "project" && defined(slug.current)]
      {"slug": slug.current, "updatedAt": _updatedAt}`
  );

// Only used by `next dev` when Sanity can't be reached, so the layout can still be developed offline
const devSampleProjects = (): Project[] =>
  [
    'Sample project one, a long title to check how the card wraps',
    'Sample project two',
    'Sample project three',
    'Sample project four',
    'Sample project five',
    'Sample project six',
  ].map((title, i) => ({
    _id: `dev-sample-${i + 1}`,
    slug: `sample-project-${i + 1}`,
    crossing_id: `FTP${i + 1} KP ${280 + i}.365`,
    title: { en: title },
    summary: { en: 'Sample summary of a crossing completed by HDDT, used only while developing offline.' },
    year: 2026 - i,
    country: ['AU', 'TH', 'GY', 'US', 'NZ', 'MY'][i],
    operationId: ['default-australia', 'default-thailand', 'default-guyana', null, null, null][i],
    pipe_duct: '42"',
    length: 400 + i * 120,
    ground_conditions: i % 2 ? ['Rock', 'Clay'] : ['Sand'],
    // Every other sample has no main image, to check both card layouts
    image:
      i % 2 === 0
        ? sampleImage(
            ['#0f766e', '#b45309', '#1d4ed8', '#7c3aed', '#be123c', '#15803d'][i],
            ['#134e4a', '#78350f', '#1e3a8a', '#4c1d95', '#881337', '#14532d'][i]
          )
        : null,
  }));

// A bigger sample set for the Projects page, so its filters and infinite scroll can be tried offline
const devSampleProjectList = (): Project[] => {
  const grounds = [['Rock'], ['Clay', 'Sand'], ['Gravel', 'Cobbles'], ['Silt'], ['Mixed ground', 'Rock']];
  return Array.from({ length: 14 }, (_, i) => ({
    ...devSampleProjects()[i % 6],
    _id: `dev-sample-list-${i + 1}`,
    slug: `sample-project-${(i % 6) + 1}`,
    crossing_id: `FTP${i + 1} KP ${100 + i * 7}.${200 + i}`,
    title: { en: `Sample crossing ${i + 1}${i % 3 === 0 ? ' under a river and highway' : ''}` },
    year: 2026 - (i % 8),
    length: 250 + i * 95,
    ground_conditions: grounds[i % grounds.length],
  }));
};

// The projects marked as featured, for the home page. Never throws: if Sanity is down the section just shows no projects.
export async function getFeaturedProjects(): Promise<Project[]> {
  try {
    const projects = await sanityFetch<Project[] | null>(
      `*[_type == "project" && defined(slug.current) && featured == true]
        | order(year desc, _createdAt desc)[0...3]
        {${projectFields}}`
    );
    return projects ?? (process.env.NODE_ENV === 'development' ? devSampleProjects() : []);
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load featured projects from Sanity', error instanceof Error ? error.message : error);
    if (process.env.NODE_ENV === 'development') return devSampleProjects();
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

// Used until the countries are created in Sanity, so the menus and map are never empty
const defaultCountries: Country[] = [
  { slug: 'australia', name: 'Australia', mapX: 87.2, mapY: 72.9, labelAbove: false },
  { slug: 'thailand', name: 'Thailand', mapX: 78, mapY: 46.1, labelAbove: true },
  { slug: 'guyana', name: 'Guyana', mapX: 33.6, mapY: 52.9, labelAbove: true },
].map(({ name, ...country }) => ({
  ...country,
  code: null,
  _id: `default-${country.slug}`,
  hasPage: true,
  name: { en: name, th: { Australia: 'ออสเตรเลีย', Thailand: 'ประเทศไทย', Guyana: 'กายอานา' }[name]! },
  image: null,
  summary:
    process.env.NODE_ENV === 'development'
      ? { en: `Sample summary for ${name}. Horizontal directional drilling across rivers, roads and pipelines.` }
      : null,
  content: null,
}));

// Dev only: a country with a map marker and a project but no location page
if (process.env.NODE_ENV === 'development') {
  defaultCountries.push({
    _id: 'default-united-states',
    slug: 'united-states',
    code: 'US',
    hasPage: false,
    name: { en: 'United States' },
    mapX: 22,
    mapY: 36,
    labelAbove: true,
    image: null,
    summary: null,
    content: null,
  });
}

const countryFields = `_id, "slug": slug.current, name, code, "hasPage": has_page != false, "mapX": map_x, "mapY": map_y, "labelAbove": map_label_above,
  "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), summary, "content": ${localizedBlocks('content')}`;

// Every country with a marker on the map, including those without a location page
export const getMapCountries = () =>
  listOrEmpty('countries', async () => {
    const countries = await sanityFetch<Country[] | null>(
      `*[_type == "country" && defined(slug.current)] | order(order asc, name.en asc){${countryFields}}`
    );
    return countries?.length ? countries : defaultCountries;
  });

// Only the countries HDDT operates in, which have a location page
export const getCountries = async () => (await getMapCountries()).filter((country) => country.hasPage);

export async function getCountry(slug: string): Promise<Country | null> {
  const country = await sanityFetch<Country | null>(
    `*[_type == "country" && slug.current == $slug && has_page != false][0]{${countryFields}}`,
    { slug }
  );
  return country ?? defaultCountries.find((c) => c.slug === slug) ?? null;
}

// The project each country shows in its map dialog
export const getCountryProjects = () =>
  listOrEmpty('country projects', async () => {
    const projects = await sanityFetch<Project[]>(
      `*[_type == "project" && defined(slug.current) && featured_for_country == true]{${projectFields}}`
    );
    // Dev only: sample projects for Australia (has a page) and the United States (no page)
    return projects?.length || process.env.NODE_ENV !== 'development'
      ? projects
      : devSampleProjects().filter((project) => project.country === 'AU' || project.country === 'US');
  });

// For the sitemap
export const getCountriesForSitemap = async () => {
  const countries = await sanityFetch<{ slug: string; updatedAt: string }[] | null>(
    `*[_type == "country" && defined(slug.current) && has_page != false]{"slug": slug.current, "updatedAt": _updatedAt}`
  );
  return countries?.length ? countries : defaultCountries.map(({ slug }) => ({ slug, updatedAt: undefined }));
};

export type KeyPerson = { _id: string; name: string; role: Localized; bio: LocalizedBlocks; photo: string | null };

const devSamplePersonnel = (): KeyPerson[] =>
  [
    ['Alex Morgan', 'Managing Director'],
    ['Priya Nair', 'Head of Operations'],
    ['Daniel Cho', 'Senior Drilling Engineer'],
    ['Sara Lindqvist', 'Health & Safety Manager'],
  ].map(([name, role], i) => ({
    _id: `dev-sample-person-${i + 1}`,
    name,
    role: { en: role },
    bio: {
      en: [
        devSampleBlock(
          `person-${i + 1}-p1`,
          `Sample biography for ${name}. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.`
        ),
        devSampleBlock(
          `person-${i + 1}-p2`,
          'Over 15 years of experience delivering horizontal directional drilling projects across the region.'
        ),
      ],
    },
    photo: null,
  }));

export const getKeyPersonnel = async () => {
  const people = await listOrEmpty('key personnel', () =>
    sanityFetch<KeyPerson[]>(
      `*[_type == "key_personnel"] | order(order asc, _createdAt asc){_id, name, role, "bio": ${localizedBlocks('bio')}, "photo": photo.asset->url + coalesce("#" + photo.asset->metadata.lqip, "")}`
    )
  );
  return people.length === 0 && process.env.NODE_ENV === 'development' ? devSamplePersonnel() : people;
};

export type CorporateDownload = {
  _id: string;
  title: Localized;
  description: Localized;
  url: string;
  experience_register?: boolean | null;
};

const devSampleDownloads = (): CorporateDownload[] =>
  [
    ['Corporate profile', 'PDF, 2 MB'],
    ['Public experience record', 'PDF, 1 MB'],
  ].map(([title, description], i) => ({
    _id: `dev-sample-download-${i + 1}`,
    title: { en: title },
    description: { en: description },
    url: `data:text/plain,${encodeURIComponent(`Sample ${title}`)}`,
    experience_register: i === 1,
  }));

export const getCorporateDownloads = async () => {
  const files = await listOrEmpty('corporate downloads', () =>
    sanityFetch<CorporateDownload[]>(
      `*[_type == "corporate_download" && defined(file.asset)] | order(order asc, _createdAt asc){_id, title, description, experience_register, "url": file.asset->url + "?dl="}`
    )
  );
  return files.length === 0 && process.env.NODE_ENV === 'development' ? devSampleDownloads() : files;
};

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

const devSampleEquipment = (): Equipment[] =>
  [
    ['Drilling rig truck', 'DR-450', '#0f766e', '#134e4a'],
    ['Mud mixing truck', 'MM-200', '#b45309', '#78350f'],
    ['Pipe handling truck', 'PH-120', '#1d4ed8', '#1e3a8a'],
    ['Vacuum excavator truck', 'VX-90', '#7e22ce', '#581c87'],
    ['Water supply truck', 'WS-300', '#be123c', '#881337'],
    ['Reamer support truck', 'RS-75', '#0e7490', '#164e63'],
    ['Crane truck', 'CT-60', '#4d7c0f', '#365314'],
    ['Drill rod truck', 'DT-180', '#a16207', '#713f12'],
  ].map(([name, model, from, to], i) => ({
    _id: `dev-sample-equipment-${i + 1}`,
    name: { en: name },
    description: { en: 'Sample equipment description.' },
    image: sampleImage(from, to),
    model,
    year: 2015 + i,
    price: i % 3 === 0 ? 'POA' : `AUD ${(180 + i * 25).toLocaleString('en-AU')},000`,
    specs: null,
    for_sale: i >= 4,
    featured: i < 3,
  }));

// Never throws: if Sanity is down the pages just show no equipment (sample items in `next dev`)
export async function getEquipment(): Promise<Equipment[]> {
  const equipment = await listOrEmpty('equipment', () =>
    sanityFetch<Equipment[]>(
      `*[_type == "equipment"] | order(order asc, _createdAt asc){_id, name, description, model, year, price, for_sale, featured, "image": image.asset->url + coalesce("#" + image.asset->metadata.lqip, ""), specs[]{_key, label, value}}`
    )
  );
  return equipment.length === 0 && process.env.NODE_ENV === 'development' ? devSampleEquipment() : equipment;
}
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
    if (process.env.NODE_ENV === 'development') return { crossings: 0, length: 0, countries: 0, locations: 0 };
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return { crossings: 0, length: 0, countries: 0, locations: 0 };
  }
}
