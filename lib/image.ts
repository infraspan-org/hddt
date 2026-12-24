// CMS image URLs carry their blur preview after a "#" (see the GROQ projections in sanity/lib), so every image keeps being a plain string.
export function splitImageUrl(src: string): { url: string; blurDataURL?: string } {
  const index = src.indexOf('#');
  if (index === -1) return { url: src };
  const blurDataURL = src.slice(index + 1);
  return { url: src.slice(0, index), blurDataURL: blurDataURL.startsWith('data:image/') ? blurDataURL : undefined };
}
