import type { PortableTextBlock } from 'next-sanity';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { languages } from '../env';
import { sanityFetch } from './client';

export type Localized = Record<string, string | null> | null;

// Rich text per language. A string is content saved before the field became rich text.
export type LocalizedBlocks = Record<string, PortableTextBlock[] | string | null> | null;

export type NewsSummary = {
  _id: string;
  slug: string;
  title: Localized;
  excerpt: Localized;
  published_at: string;
  category: 'hdd_crossings' | 'hddt_social' | null;
  image: string | null;
};

export type NewsArticle = NewsSummary & {
  // Per language. Image blocks come with their `url`.
  body: LocalizedBlocks;
  gallery: { _key: string; url: string; caption: Localized }[] | null;
};

export type ProjectSummary = {
  _id: string;
  slug: string;
  title: Localized;
  summary: Localized;
};

export type Project = ProjectSummary & {
  image: string | null;
  country: { slug: string; name: Localized } | null;
};

export type FeaturedProject = {
  _id: string;
  slug: string;
  title: Localized;
  country: { name: Localized } | null;
  featured_rank: number;
  image: string | null;
};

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
      (l) => `"${l.id}": coalesce(${field}.${l.id}[]{..., _type == "image" => {"url": asset->url}}, ${field}.${l.id})`
    )
    .join(', ')}}`;

const sampleImage = (from: string, to: string) =>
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
    image: null,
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
        "tabs": about_story[]{_key, title, "image": image.asset->url, "content": ${localizedBlocks('content')}},
        "capabilities": about_capabilities[0...3]{_key, title, "image": image.asset->url, "content": ${localizedBlocks('content')}}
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
    category,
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
        {_id, "slug": slug.current, title, excerpt, published_at, category, "image": main_image.asset->url}`
      ),
      () => devSampleNews()
    )
  );

export const getNewsArticle = async (slug: string) =>
  devNewsFallback(
    await sanityFetch<NewsArticle | null>(
      `*[_type == "news_post" && slug.current == $slug][0]{
        _id, "slug": slug.current, title, excerpt, published_at, category,
        "image": main_image.asset->url,
        "body": ${localizedBlocks('body')},
        "gallery": images[defined(asset)]{_key, "url": asset->url, caption}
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

// Every project, or only the ones in the country with this slug
export const getProjects = (countrySlug?: string) =>
  listOrEmpty('projects', () =>
    sanityFetch<ProjectSummary[]>(
      `*[_type == "project" && defined(slug.current) && ($country == "" || country->slug.current == $country)]
        | order(_createdAt desc)
        {_id, "slug": slug.current, title, summary}`,
      { country: countrySlug ?? '' }
    )
  );

export const getProject = (slug: string) =>
  sanityFetch<Project | null>(
    `*[_type == "project" && slug.current == $slug][0]
      {_id, "slug": slug.current, title, summary, "image": main_image.asset->url,
       "country": country->{"slug": slug.current, "name": name}}`,
    { slug }
  );

// For the sitemap
export const getProjectsForSitemap = () =>
  sanityFetch<{ slug: string; updatedAt: string }[]>(
    `*[_type == "project" && defined(slug.current)]
      {"slug": slug.current, "updatedAt": _updatedAt}`
  );

// Only used by `next dev` when Sanity can't be reached, so the layout can still be developed offline
const devSampleProjects = (): FeaturedProject[] =>
  [
    'Sample project one, a long title to check how the large card wraps',
    'Sample project two',
    'Sample project three',
  ].map((title, i) => ({
    _id: `dev-sample-${i + 1}`,
    slug: `sample-project-${i + 1}`,
    title: { en: title },
    country: null,
    featured_rank: i + 1,
    image: null,
  }));

// Featured #1 to #3 for the home page. Never throws: if Sanity is down the section just shows no projects.
export async function getFeaturedProjects(): Promise<FeaturedProject[]> {
  try {
    const projects = await sanityFetch<FeaturedProject[] | null>(
      `*[_type == "project" && defined(slug.current) && featured_rank in [1, 2, 3]]
        | order(featured_rank asc)
        {_id, "slug": slug.current, title, "country": country->{name}, featured_rank, "image": main_image.asset->url}`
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
  // Marker position on the world map, in percent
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
  _id: `default-${country.slug}`,
  name: { en: name, th: { Australia: 'ออสเตรเลีย', Thailand: 'ประเทศไทย', Guyana: 'กายอานา' }[name]! },
  image: null,
  summary: null,
  content: null,
}));

const countryFields = `_id, "slug": slug.current, name, "mapX": map_x, "mapY": map_y, "labelAbove": map_label_above,
  "image": image.asset->url, summary, "content": ${localizedBlocks('content')}`;

export const getCountries = () =>
  listOrEmpty('countries', async () => {
    const countries = await sanityFetch<Country[] | null>(
      `*[_type == "country" && defined(slug.current)] | order(order asc, name.en asc){${countryFields}}`
    );
    return countries?.length ? countries : defaultCountries;
  });

export async function getCountry(slug: string): Promise<Country | null> {
  const country = await sanityFetch<Country | null>(
    `*[_type == "country" && slug.current == $slug][0]{${countryFields}}`,
    { slug }
  );
  return country ?? defaultCountries.find((c) => c.slug === slug) ?? null;
}

// For the sitemap
export const getCountriesForSitemap = async () => {
  const countries = await sanityFetch<{ slug: string; updatedAt: string }[] | null>(
    `*[_type == "country" && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt}`
  );
  return countries?.length ? countries : defaultCountries.map(({ slug }) => ({ slug, updatedAt: undefined }));
};
