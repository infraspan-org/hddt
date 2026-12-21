export const locales = ['en-au', 'en-th', 'th-th', 'en-gy'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en-au';

export const localeCookie = 'NEXT_LOCALE';

// Visitor's country from the IP address, set by the proxy so the browser can read it
export const geoCookie = 'HDDT_COUNTRY';

// Query parameter added when redirecting from a retired domain such as hddthailand.com
export const legacyFlag = 'from_legacy';

export const thaiLanguageKey = 'hddt:thai-locale';

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

// Country code of a locale, e.g. "th-th" -> "TH". Matches the `markets` values in Sanity
export const marketOf = (locale: string) => locale.split('-')[1].toUpperCase();

// Domains that redirect permanently into a country's locale routes
export const legacyDomains: Record<string, { country: string }> = {
  'hddthailand.com': { country: 'TH' },
  'www.hddthailand.com': { country: 'TH' },
};

const countryLocales: Record<string, Locale[]> = {
  AU: ['en-au'],
  TH: ['th-th', 'en-th'],
  GY: ['en-gy'],
};

export function pickLocaleForCountry(country: string, acceptLanguage: string | null): Locale | undefined {
  const options = countryLocales[country.toUpperCase()];
  if (!options) return undefined;
  const wanted = (acceptLanguage ?? '').split(',').map((part) => part.split(';')[0].trim().toLowerCase().split('-')[0]);
  return (
    options.find((locale) => wanted.includes(locale.split('-')[0])) ??
    options.find((locale) => locale.startsWith('en')) ??
    options[0]
  );
}

export function detectLocale(opts: {
  cookie?: string;
  country?: string | null;
  acceptLanguage: string | null;
}): Locale {
  if (opts.cookie && hasLocale(opts.cookie)) return opts.cookie;
  if (opts.country) {
    const fromCountry = pickLocaleForCountry(opts.country, opts.acceptLanguage);
    if (fromCountry) return fromCountry;
  }
  return defaultLocale;
}
