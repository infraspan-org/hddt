import type { Country } from './queries';

// Map markers for `next dev`, which doesn't call Sanity. Never used in production builds.
const country = (slug: string, name: string, code: string, mapX: number, mapY: number): Country => ({
  _id: `dev-${slug}`,
  slug,
  name: { en: name },
  code,
  hasPage: true,
  mapX,
  mapY,
  image: null,
  emoji: null,
  summary: null,
  content: null,
});

export const devMapCountries: Country[] = [
  country('thailand', 'Thailand', 'TH', 78, 46.1),
  country('australia', 'Australia', 'AU', 87.2, 72.9),
  country('guyana', 'Guyana', 'GY', 33.6, 50.9),
];
