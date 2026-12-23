import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { sanityFetch } from './client';

export type Localized = Record<string, string | null> | null;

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
  markets: string[] | null;
  body: Record<string, import('next-sanity').PortableTextBlock[] | null> | null;
};

export type ProjectSummary = {
  _id: string;
  slug: string;
  title: Localized;
  summary: Localized;
};

export type Project = ProjectSummary & {
  markets: string[] | null;
  image: string | null;
};

export type FeaturedProject = {
  _id: string;
  slug: string;
  title: Localized;
  markets: string[] | null;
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

export type AboutCapability = { _key: string; title: Localized; image: string | null; content: Localized };

export type AboutPage = {
  images: { url: string; alt: Localized }[] | null;
  tabs: { _key: string; title: Localized; content: Localized }[] | null;
  // Up to three, in order. Also shown as the home page capability cards.
  capabilities: AboutCapability[] | null;
};

const sampleImage = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`
  )}`;

// Only used by `next dev` when Sanity isn't set up or can't be reached, so the page can still be developed offline
const devSampleAboutPage = (): AboutPage => ({
  images: [
    { url: sampleImage('#0f766e', '#134e4a'), alt: { en: 'Sample image one' } },
    { url: sampleImage('#b45309', '#78350f'), alt: { en: 'Sample image two' } },
    { url: sampleImage('#1d4ed8', '#1e3a8a'), alt: { en: 'Sample image three' } },
  ],
  tabs: ['Our mission', 'Our people', 'Our safety', 'Our history'].map((title, i) => ({
    _key: `dev-sample-${i + 1}`,
    title: { en: title },
    content: {
      en: `Sample text for "${title}". Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
    },
  })),
  capabilities: [1, 2, 3].map((n) => ({
    _key: `dev-sample-${n}`,
    title: { en: `Sample capability ${n}` },
    image: null,
    content: {
      en: `Sample details for capability ${n}. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.`,
    },
  })),
});

// Never throws: if Sanity is down the page just shows no images or tabs
export async function getAboutPage(market: string): Promise<AboutPage | null> {
  try {
    const page = await sanityFetch<AboutPage | null>(
      `*[_type == "about_page" && market == $market][0]{
        "images": images[defined(image.asset)][0...3]{"url": image.asset->url, alt},
        "tabs": tabs[]{_key, title, content},
        "capabilities": capabilities[0...3]{_key, title, "image": image.asset->url, content}
      }`,
      { market }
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

// Only used by `next dev` (Sanity isn't called there, or can't be reached), so the News pages can be developed offline
const devSampleNews = (market: string): NewsArticle[] =>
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
    markets: [market],
    body: {
      en: [
        {
          _type: 'block',
          _key: `dev-sample-block-${i + 1}`,
          style: 'normal',
          markDefs: [],
          children: [
            {
              _type: 'span',
              _key: `dev-sample-span-${i + 1}`,
              marks: [],
              text: 'Sample article body. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
            },
          ],
        },
      ],
    },
  }));

const devNewsFallback = <T>(value: T | null, sample: () => T): T | null =>
  value ?? (process.env.NODE_ENV === 'development' ? sample() : null);

// Every query filters on `$market in markets` so content never leaks to other countries
export const getNewsList = (market: string) =>
  listOrEmpty('news', async () =>
    devNewsFallback<NewsSummary[]>(
      await sanityFetch<NewsSummary[] | null>(
        `*[_type == "news_post" && defined(slug.current) && $market in markets]
        | order(published_at desc)
        {_id, "slug": slug.current, title, excerpt, published_at, category, "image": main_image.asset->url}`,
        { market }
      ),
      () => devSampleNews(market)
    )
  );

export const getNewsArticle = async (market: string, slug: string) =>
  devNewsFallback(
    await sanityFetch<NewsArticle | null>(
      `*[_type == "news_post" && slug.current == $slug && $market in markets][0]
      {_id, "slug": slug.current, title, excerpt, published_at, category, body, markets, "image": main_image.asset->url}`,
      { market, slug }
    ),
    () => devSampleNews(market).find((post) => post.slug === slug) ?? null
  );

// For the sitemap: every post with the markets it is published for
export const getNewsForSitemap = () =>
  sanityFetch<{ slug: string; markets: string[] | null; updatedAt: string }[]>(
    `*[_type == "news_post" && defined(slug.current)]
      {"slug": slug.current, markets, "updatedAt": _updatedAt}`
  );

export const getProjects = (market: string) =>
  listOrEmpty('projects', () =>
    sanityFetch<ProjectSummary[]>(
      `*[_type == "project" && defined(slug.current) && $market in markets]
        | order(_createdAt desc)
        {_id, "slug": slug.current, title, summary}`,
      { market }
    )
  );

export const getProject = (market: string, slug: string) =>
  sanityFetch<Project | null>(
    `*[_type == "project" && slug.current == $slug && $market in markets][0]
      {_id, "slug": slug.current, title, summary, markets, "image": main_image.asset->url}`,
    { market, slug }
  );

// For the sitemap: every project with the markets it is published for
export const getProjectsForSitemap = () =>
  sanityFetch<{ slug: string; markets: string[] | null; updatedAt: string }[]>(
    `*[_type == "project" && defined(slug.current)]
      {"slug": slug.current, markets, "updatedAt": _updatedAt}`
  );

// Only used by `next dev` when Sanity can't be reached, so the layout can still be developed offline
const devSampleProjects = (market: string): FeaturedProject[] =>
  [
    'Sample project one, a long title to check how the large card wraps',
    'Sample project two',
    'Sample project three',
  ].map((title, i) => ({
    _id: `dev-sample-${i + 1}`,
    slug: `sample-project-${i + 1}`,
    title: { en: title },
    markets: [market],
    featured_rank: i + 1,
    image: null,
  }));

// Featured #1 to #3 for the home page. Never throws: if Sanity is down the section just shows no projects.
export async function getFeaturedProjects(market: string): Promise<FeaturedProject[]> {
  try {
    const projects = await sanityFetch<FeaturedProject[] | null>(
      `*[_type == "project" && defined(slug.current) && $market in markets && featured_rank in [1, 2, 3]]
        | order(featured_rank asc)
        {_id, "slug": slug.current, title, markets, featured_rank, "image": main_image.asset->url}`,
      { market }
    );
    return projects ?? (process.env.NODE_ENV === 'development' ? devSampleProjects(market) : []);
  } catch (error) {
    // Let Next.js handle its own errors, e.g. requests cancelled at the end of a prerender
    unstable_rethrow(error);
    console.warn('Failed to load featured projects from Sanity', error instanceof Error ? error.message : error);
    if (process.env.NODE_ENV === 'development') return devSampleProjects(market);
    // During a prerender this never resolves, so the failure isn't built into the page
    await connection();
    return [];
  }
}
