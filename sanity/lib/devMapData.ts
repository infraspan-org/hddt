import type { Country, Project } from './queries';

// Sample map markers for `next dev`, which doesn't call Sanity. Never used in production builds.
const country = (slug: string, name: string, code: string, hasPage: boolean, mapX: number, mapY: number): Country => ({
  _id: `dev-${slug}`,
  slug,
  name: { en: name },
  code,
  hasPage,
  mapX,
  mapY,
  image: null,
  emoji: null,
  summary: { en: `Sample summary for ${name}.` },
  content: null,
});

export const devMapCountries: Country[] = [
  country('australia', 'Australia', 'AU', true, 87.2, 72.9),
  country('guyana', 'Guyana', 'GY', true, 33.6, 50.9),
  country('thailand', 'Thailand', 'TH', true, 78, 46.1),
  country('myanmar', 'Myanmar', 'MM', false, 76.7, 43.3),
  country('vietnam', 'Vietnam', 'VN', false, 80.2, 46.8),
  country('singapore', 'Singapore', 'SG', false, 78.8, 55.5),
  country('taiwan', 'Taiwan', 'TW', false, 83.6, 41.3),
  country('israel', 'Israel', 'IL', false, 59.7, 36.5),
  country('saudi-arabia', 'Saudi Arabia', 'SA', false, 62.9, 41),
  country('nigeria', 'Nigeria', 'NG', false, 52.2, 50.4),
];

// One project per marker-only country, so each of them shows up on the map
export const devMapProjects: Project[] = devMapCountries
  .filter((c) => !c.hasPage)
  .map((c) => ({
    _id: `dev-project-${c.slug}`,
    slug: `sample-${c.slug}`,
    crossing_id: null,
    title: { en: `Sample crossing in ${c.code}` },
    summary: { en: 'Sample project shown while developing without Sanity.' },
    year: 2024,
    country: c.code,
    operationId: null,
    pipe_duct: null,
    length: null,
    ground_conditions: null,
    image: null,
  }));
