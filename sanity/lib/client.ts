import { cacheLife, cacheTag } from 'next/cache';
import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId } from '../env';

export const client = createClient({
  // createClient throws on an empty id; sanityFetch skips requests until one is set
  projectId: projectId || 'unset',
  dataset,
  apiVersion,
  useCdn: false,
});

// `next dev` doesn't call Sanity (the pages show the site text keys and empty lists). Set SANITY_IN_DEV=true to call it anyway.
export const skipSanity = process.env.NODE_ENV === 'development' && process.env.SANITY_IN_DEV !== 'true';

// Cached across requests and built into the prerendered pages (and their prefetches), so pages open with their
// content instead of skeletons. The revalidate webhook refreshes it through the tags. Errors aren't cached.
export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = ['sanity']
): Promise<T> {
  'use cache';
  cacheLife('max');
  cacheTag(...tags);
  if (!projectId || skipSanity) return null as T;
  return client.fetch<T>(query, params);
}
