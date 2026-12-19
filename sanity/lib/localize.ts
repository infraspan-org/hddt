import { toLanguageId } from '../env';

type Localized = Partial<Record<string, string | null>> | null | undefined;

// Picks the text for the route locale (e.g. "th-th" -> th), falling back to English
export function localize(value: Localized, locale: string, fallback = ''): string {
  const lang = toLanguageId(locale);
  return value?.[lang] || value?.en || fallback;
}
