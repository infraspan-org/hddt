import { localize } from '@/sanity/lib/localize';
import type { NewsCategoryRef } from '@/sanity/lib/queries';

// The badge of a news post's category: its id (for the filter), name and Chakra colour palette
export function newsBadge(category: NewsCategoryRef | null, lang: string) {
  return {
    category: category?.id ?? null,
    categoryLabel: category ? localize(category.title, lang) : '',
    categoryColor: category?.color ?? 'gray',
  };
}

// The categories used by at least one post, for the filter dropdown
export function newsFilterOptions(posts: { category: NewsCategoryRef | null }[], lang: string) {
  const options = new Map<string, string>();
  for (const { category } of posts) {
    if (category && !options.has(category.id)) options.set(category.id, localize(category.title, lang));
  }
  return [...options].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, lang));
}

// e.g. "18 December 2026"; "th" uses Thai month names and the Buddhist year
export const formatNewsDate = (lang: string, date: string) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(date)
  );
