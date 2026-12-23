import type { PortableTextBlock } from 'next-sanity';
import { toLanguageId } from '../env';

type Localized = Partial<Record<string, string | null>> | null | undefined;

// Picks the text for the route locale (e.g. "th-th" -> th), falling back to English
export function localize(value: Localized, locale: string, fallback = ''): string {
  const lang = toLanguageId(locale);
  return value?.[lang] || value?.en || fallback;
}

// Same as `localize` for rich text (`localized_blocks`). Also accepts a plain string saved before a field
// became rich text.
export function localizeBlocks(
  value: Partial<Record<string, PortableTextBlock[] | string | null>> | null | undefined,
  locale: string
): PortableTextBlock[] | string | null {
  const own = value?.[toLanguageId(locale)];
  return (own?.length ? own : value?.en) || null;
}
