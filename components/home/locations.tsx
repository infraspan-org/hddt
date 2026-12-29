import { Flex } from '@chakra-ui/react';
import { Suspense } from 'react';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { skipSanity } from '@/sanity/lib/client';
import { devMapCountries, devMapProjects } from '@/sanity/lib/devMapData';
import { localize } from '@/sanity/lib/localize';
import { getCountryProjects, getMapCountries, type Country, type Project } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { LocationsMap, type MapLocation } from './locations-map';
import { LocationsSkeleton } from './section-skeletons';

// The flag emoji of an ISO 3166-1 alpha-2 code, e.g. "TH" gives 🇹🇭
const flagEmoji = (code: string | null) =>
  code && /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...Array.from(code, (letter) => 0x1f1a5 + letter.charCodeAt(0)))
    : null;

function toMapLocations(lang: string, countries: Country[], projects: Project[]): MapLocation[] {
  const markerOnlyCodes = new Set(countries.filter((c) => !c.hasPage && c.code).map((c) => c.code));
  return countries.flatMap((country): MapLocation[] => {
    if (country.mapX === null || country.mapY === null) return [];
    // A project goes on its own country's marker if that country has no page, otherwise on its operation's marker
    const project = projects.find((p) =>
      country.hasPage
        ? p.operationId === country._id && !markerOnlyCodes.has(p.country)
        : country.code && p.country === country.code
    );
    const page = country.hasPage
      ? { href: `/${lang}/locations/${country.slug}`, summary: localize(country.summary, lang) || null }
      : undefined;
    if (!page && !project) return [];
    return [
      {
        slug: country.slug,
        name: localize(country.name, lang, country.slug),
        x: country.mapX,
        y: country.mapY,
        image: country.image,
        emoji: country.emoji || flagEmoji(country.code),
        page,
        project: project && {
          title: localize(project.title, lang),
          summary: localize(project.summary, lang) || null,
          href: `/${lang}/projects/${project.slug}`,
          allHref: country.code ? `/${lang}/projects?country=${encodeURIComponent(country.code)}#all-projects` : null,
        },
      },
    ];
  });
}

function LocationsContent({
  lang,
  siteText,
  countries = [],
  projects = [],
}: {
  lang: string;
  siteText?: SiteText;
  countries?: Country[];
  projects?: Project[];
}) {
  return (
    <Section id="locations" contentProps={{ direction: 'column', gap: { base: 7, md: 10 }, py: { base: 14, sm: 20 } }}>
      <Flex direction="column" align="flex-start" minW="0">
        <SectionHeading href="#locations" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_locations_heading', lang)}
        </SectionHeading>
      </Flex>
      <LocationsMap
        locations={toMapLocations(lang, countries, projects)}
        labels={{
          map: t(siteText, 'home_locations_map_label', lang),
          visit: t(siteText, 'home_locations_visit', lang),
          project: t(siteText, 'home_locations_project_label', lang),
          projectLink: t(siteText, 'home_locations_project_link', lang),
          allProjects: t(siteText, 'home_locations_all_projects', lang),
          legendOperations: t(siteText, 'home_locations_legend_operations', lang),
          legendProjects: t(siteText, 'home_locations_legend_projects', lang),
          close: t(siteText, 'home_locations_close', lang),
          previous: t(siteText, 'common_previous', lang),
          next: t(siteText, 'common_next', lang),
        }}
      />
    </Section>
  );
}

async function CmsLocations({ lang }: { lang: string }) {
  if (skipSanity) {
    return <LocationsContent lang={lang} siteText={{}} countries={devMapCountries} projects={devMapProjects} />;
  }
  const [siteText, countries, projects] = await Promise.all([getSiteText(), getMapCountries(), getCountryProjects()]);
  return <LocationsContent lang={lang} siteText={siteText} countries={countries} projects={projects} />;
}

export function Locations({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<LocationsSkeleton />}>
      <CmsLocations lang={lang} />
    </Suspense>
  );
}
