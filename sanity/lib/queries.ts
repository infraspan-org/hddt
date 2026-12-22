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
};

export type NewsArticle = NewsSummary & {
  markets: string[] | null;
  image: string | null;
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

// Every query filters on `$market in markets` so content never leaks to other countries
export const getNewsList = (market: string) =>
  listOrEmpty('news', () =>
    sanityFetch<NewsSummary[]>(
      `*[_type == "news_post" && defined(slug.current) && $market in markets]
        | order(published_at desc)
        {_id, "slug": slug.current, title, excerpt, published_at}`,
      { market }
    )
  );

export const getNewsArticle = (market: string, slug: string) =>
  sanityFetch<NewsArticle | null>(
    `*[_type == "news_post" && slug.current == $slug && $market in markets][0]
      {_id, "slug": slug.current, title, excerpt, published_at, body, markets, "image": main_image.asset->url}`,
    { market, slug }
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
    return projects ?? [];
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
