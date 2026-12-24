import { Box, Flex } from '@chakra-ui/react';
import { Suspense } from 'react';
import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { localize } from '@/sanity/lib/localize';
import { getCountryProjects, getMapCountries, type Country, type Project } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { LocationsMap, type MapLocation } from './locations-map';

function toMapLocations(lang: string, countries: Country[], projects: Project[]): MapLocation[] {
  return countries.flatMap((country): MapLocation[] => {
    if (country.mapX === null || country.mapY === null) return [];
    const project = projects.find((p) => country.code && p.country === country.code);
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
        labelAbove: country.labelAbove ?? false,
        image: country.image,
        page,
        project: project && {
          title: localize(project.title, lang),
          summary: localize(project.summary, lang) || null,
          href: `/${lang}/projects/${project.slug}`,
          allHref: `/${lang}/projects?country=${project.country}#all-projects`,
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
        <SectionBullet href="#locations" mb="4">
          {t(siteText, 'home_locations_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_locations_heading', lang)}
        </Box>
      </Flex>
      <LocationsMap
        locations={toMapLocations(lang, countries, projects)}
        labels={{
          map: t(siteText, 'home_locations_map_label', lang),
          visit: t(siteText, 'home_locations_visit', lang),
          project: t(siteText, 'home_locations_project_label', lang),
          projectLink: t(siteText, 'home_locations_project_link', lang),
          allProjects: t(siteText, 'home_locations_all_projects', lang),
          previous: t(siteText, 'news_gallery_previous', lang),
          next: t(siteText, 'news_gallery_next', lang),
          close: t(siteText, 'home_locations_close', lang),
        }}
      />
    </Section>
  );
}

async function CmsLocations({ lang }: { lang: string }) {
  const [siteText, countries, projects] = await Promise.all([getSiteText(), getMapCountries(), getCountryProjects()]);
  return <LocationsContent lang={lang} siteText={siteText} countries={countries} projects={projects} />;
}

export function Locations({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<LocationsContent lang={lang} />}>
      <CmsLocations lang={lang} />
    </Suspense>
  );
}
