export const locales = ['en', 'th'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

// Remembers the visitor's language, so paths without a locale (e.g. "/") open in it
export const localeCookie = 'NEXT_LOCALE';

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

// Retired locale prefixes (one per country) and the language they map to now
export const retiredLocales: Record<string, Locale> = { 'en-au': 'en', 'en-th': 'en', 'en-gy': 'en', 'th-th': 'th' };

// Domains that redirect permanently into the Thai site
export const legacyDomains: Record<string, Locale> = {
  'hddthailand.com': 'th',
  'www.hddthailand.com': 'th',
};

export function detectLocale(opts: { cookie?: string; acceptLanguage: string | null }): Locale {
  if (opts.cookie && hasLocale(opts.cookie)) return opts.cookie;
  const wanted = (opts.acceptLanguage ?? '')
    .split(',')
    .map((part) => part.split(';')[0].trim().toLowerCase().split('-')[0]);
  return locales.find((locale) => wanted.includes(locale)) ?? defaultLocale;
}
