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
  body: Record<string, import('next-sanity').PortableTextBlock[] | null> | null;
};

export type ProjectSummary = {
  _id: string;
  slug: string;
  title: Localized;
  summary: Localized;
};

// Every query filters on `$market in markets` so content never leaks to other countries
export const getNewsList = (market: string) =>
  sanityFetch<NewsSummary[]>(
    `*[_type == "news_post" && defined(slug.current) && $market in markets]
      | order(published_at desc)
      {_id, "slug": slug.current, title, excerpt, published_at}`,
    { market }
  );

export const getNewsArticle = (market: string, slug: string) =>
  sanityFetch<NewsArticle | null>(
    `*[_type == "news_post" && slug.current == $slug && $market in markets][0]
      {_id, "slug": slug.current, title, excerpt, published_at, body, markets}`,
    { market, slug }
  );

// For the sitemap: every post with the markets it is published for
export const getNewsForSitemap = () =>
  sanityFetch<{ slug: string; markets: string[] | null; updatedAt: string }[]>(
    `*[_type == "news_post" && defined(slug.current)]
      {"slug": slug.current, markets, "updatedAt": _updatedAt}`
  );

export const getProjects = (market: string) =>
  sanityFetch<ProjectSummary[]>(
    `*[_type == "project" && defined(slug.current) && $market in markets]
      | order(_createdAt desc)
      {_id, "slug": slug.current, title, summary}`,
    { market }
  );
