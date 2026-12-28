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

// Fetch with cache tags so the revalidate webhook can refresh affected pages
export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = ['sanity']
): Promise<T> {
  if (!projectId || skipSanity) return null as T;
  return client.fetch<T>(query, params, { next: { tags } });
}
