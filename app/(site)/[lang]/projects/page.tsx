import { Box, Button, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuDownload } from 'react-icons/lu';

import { CardCarousel, CardCarouselSkeleton } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';
import { ListEmptyState } from '@/components/list-empty-state';
import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { fixedPageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getExperienceRegister, getProjects, getProjectsPageFeatured } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { ProjectCard } from '../project-card';
import { ProjectsGrid, ProjectsGridSkeleton } from './projects-grid';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', { headingKey: 'projects_heading', title: 'Projects' });
}

type Params = Pick<PageProps<'/[lang]/projects'>, 'params'>;

async function FeaturedProjects({ params }: Params) {
  const { lang } = await params;
  const [siteText, featured] = await Promise.all([getSiteText(), getProjectsPageFeatured()]);
  if (featured.length === 0)
    return <ListEmptyState title={t(siteText, 'projects_featured_empty', lang, 'No featured projects yet.')} />;
  return (
    <CardCarousel
      labels={{
        previous: t(siteText, 'common_previous', lang),
        next: t(siteText, 'common_next', lang),
      }}
    >
      {featured.slice(0, 6).map((project) => (
        <Box key={project._id} {...carouselItemProps}>
          <ProjectCard project={project} lang={lang} siteText={siteText} large />
        </Box>
      ))}
    </CardCarousel>
  );
}

async function AllProjects({ params }: Params) {
  const { lang } = await params;
  const [siteText, projects, register] = await Promise.all([getSiteText(), getProjects(), getExperienceRegister()]);

  const countries = [...new Set(projects.map((project) => project.country).filter((code) => !!code))]
    .map((code) => ({ value: code!, label: countryName(code, lang) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  const grounds = [...new Set(projects.flatMap((project) => project.ground_conditions ?? []))].sort((a, b) =>
    a.localeCompare(b, lang)
  );

  return (
    <>
      {register && (
        <Button asChild colorPalette="secondary" variant="outline" alignSelf="flex-start" mb="6">
          <a href={register.url} download>
            <LuDownload />
            {t(siteText, 'projects_experience_register_download', lang, 'Download experience register')}
          </a>
        </Button>
      )}
      <ProjectsGrid
        items={projects.map((project) => ({
          id: project._id,
          card: <ProjectCard project={project} lang={lang} siteText={siteText} />,
          country: project.country,
          length: project.length,
          ground: project.ground_conditions ?? [],
          search: [project.crossing_id, localize(project.title, lang), localize(project.summary, lang)]
            .filter(Boolean)
            .join(' ')
            .toLowerCase(),
        }))}
        countries={countries}
        grounds={grounds}
        labels={{
          search: t(siteText, 'projects_filter_search', lang, 'Search'),
          searchPlaceholder: t(
            siteText,
            'projects_filter_search_placeholder',
            lang,
            'Title, description or reference ID'
          ),
          country: t(siteText, 'projects_label_country', lang),
          allCountries: t(siteText, 'projects_filter_all', lang, 'All countries'),
          minLength: t(siteText, 'projects_filter_min_length', lang, 'Minimum length (m)'),
          minLengthPlaceholder: t(siteText, 'projects_filter_min_length_placeholder', lang, '0'),
          ground: t(siteText, 'projects_label_ground_conditions', lang),
          groundPlaceholder: t(siteText, 'projects_filter_ground_placeholder', lang, 'Any ground'),
          groundSelected: t(siteText, 'projects_filter_ground_selected', lang, '{count} selected'),
          groundOpen: t(siteText, 'projects_filter_ground_open', lang, 'Show options'),
          groundClear: t(siteText, 'projects_filter_ground_clear', lang, 'Clear ground conditions'),
          groundRemove: t(siteText, 'projects_filter_ground_remove', lang, 'Remove {item}'),
          groundNoResults: t(siteText, 'projects_filter_ground_no_results', lang, 'No matches'),
          groundResults: t(siteText, 'projects_filter_ground_results', lang, '{count} options'),
          reset: t(siteText, 'projects_filter_reset', lang, 'Reset filters'),
          loading: t(siteText, 'common_loading', lang, 'Loading'),
          end: t(siteText, 'common_list_end', lang),
          backToTop: t(siteText, 'common_back_to_top', lang),
          empty: t(siteText, 'projects_empty', lang),
          noMatch: t(siteText, 'projects_no_match', lang, 'No projects match your filters.'),
        }}
      />
    </>
  );
}

async function Heading({
  params,
  textKey,
  id,
}: Params & { textKey: 'projects_featured_heading' | 'projects_all_heading'; id: string }) {
  const { lang } = await params;
  const siteText = await getSiteText();
  return (
    <SectionHeading href={`#${id}`} fontSize={{ base: '2xl', lg: '3xl' }} mb="6">
      {t(siteText, textKey, lang)}
    </SectionHeading>
  );
}

export default function ProjectsPage(props: PageProps<'/[lang]/projects'>) {
  return (
    <main>
      <PageHeader
        params={props.params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_projects' }]}
        heading={{ textKey: 'projects_heading' }}
      />
      <Section id="featured-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<Skeleton h="9" w="64" mb="6" />}>
          <Heading params={props.params} textKey="projects_featured_heading" id="featured-projects" />
        </Suspense>
        <Suspense fallback={<CardCarouselSkeleton />}>
          <FeaturedProjects params={props.params} />
        </Suspense>
      </Section>
      <Section id="all-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<Skeleton h="9" w="64" mb="6" />}>
          <Heading params={props.params} textKey="projects_all_heading" id="all-projects" />
        </Suspense>
        <Suspense
          fallback={
            <>
              <Skeleton h="10" w="64" mb="6" />
              <ProjectsGridSkeleton />
            </>
          }
        >
          <AllProjects params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
