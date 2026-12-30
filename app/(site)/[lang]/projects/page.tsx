import { Box, Button, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LuDownload } from 'react-icons/lu';

import { CardCarousel } from '@/components/ui/card-carousel';
import { LoadingSpinner, CarouselPlaceholder } from '@/components/ui/loading-spinner';
import { carouselItemProps } from '@/components/ui/card-carousel-item';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { fixedPageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getExperienceRegister, getProjects, getProjectsPageFeatured } from '@/sanity/lib/queries';
import { getSiteText, optionalText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '@/components/layout/page-header';
import { ProjectCard } from '@/components/projects/project-card';
import { ProjectsTable, ProjectsTableSkeleton } from '@/components/projects/projects-table';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', 'projects_heading');
}

type Params = Pick<PageProps<'/[lang]/projects'>, 'params'>;

async function FeaturedProjects({ params }: Params) {
  const { lang } = await params;
  const [siteText, featured] = await Promise.all([getSiteText(), getProjectsPageFeatured()]);
  if (featured.length === 0) return <ListEmptyState title={t(siteText, 'projects_featured_empty', lang)} />;
  return (
    <CardCarousel
      labels={{
        previous: t(siteText, 'common_previous', lang),
        next: t(siteText, 'common_next', lang),
      }}
    >
      {featured.slice(0, 6).map((project) => (
        <Box key={project._id} {...carouselItemProps}>
          <ProjectCard project={project} lang={lang} siteText={siteText} layout="large" />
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
    <ProjectsTable
      lang={lang}
      download={
        register && (
          <Button asChild colorPalette="secondary" variant="outline" flexShrink={0}>
            <a href={register.url} download>
              <LuDownload />
              {t(siteText, 'projects_experience_register_download', lang)}
            </a>
          </Button>
        )
      }
      rows={projects.map((project) => ({
        id: project._id,
        href: `/${lang}/projects/${project.slug}`,
        crossingId: project.crossing_id ?? '',
        title: localize(project.title, lang),
        year: project.year,
        country: project.country,
        countryName: countryName(project.country, lang),
        length: project.length,
        pipeDuct: project.pipe_duct ?? '',
        ground: project.ground_conditions ?? [],
        search: [project.crossing_id, localize(project.title, lang), localize(project.summary, lang)]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
      }))}
      countries={countries}
      grounds={grounds}
      labels={{
        search: t(siteText, 'projects_filter_search', lang),
        searchPlaceholder: t(siteText, 'projects_filter_search_placeholder', lang),
        filters: t(siteText, 'projects_filter_button', lang),
        save: t(siteText, 'projects_filter_save', lang),
        close: t(siteText, 'common_close', lang),
        country: t(siteText, 'projects_label_country', lang),
        allCountries: t(siteText, 'projects_filter_all', lang),
        minLength: t(siteText, 'projects_filter_min_length', lang),
        minLengthPlaceholder: t(siteText, 'projects_filter_min_length_placeholder', lang),
        ground: t(siteText, 'projects_label_ground_conditions', lang),
        groundPlaceholder: t(siteText, 'projects_filter_ground_placeholder', lang),
        groundSelected: t(siteText, 'projects_filter_ground_selected', lang),
        groundOpen: t(siteText, 'projects_filter_ground_open', lang),
        groundClear: t(siteText, 'projects_filter_ground_clear', lang),
        groundRemove: t(siteText, 'projects_filter_ground_remove', lang),
        groundNoResults: t(siteText, 'projects_filter_ground_no_results', lang),
        groundResults: t(siteText, 'projects_filter_ground_results', lang),
        reset: t(siteText, 'projects_filter_reset', lang),
        crossingId: t(siteText, 'projects_label_crossing_id', lang),
        title: t(siteText, 'projects_label_title', lang),
        year: t(siteText, 'projects_label_year', lang),
        length: t(siteText, 'projects_label_length', lang),
        pipeDuct: t(siteText, 'projects_label_pipe_duct', lang),
        actions: t(siteText, 'projects_table_actions', lang),
        view: t(siteText, 'projects_card_link', lang),
        caption: optionalText(siteText, 'projects_table_caption', lang),
        pagination: t(siteText, 'projects_table_pagination', lang),
        previous: t(siteText, 'common_previous', lang),
        next: t(siteText, 'common_next', lang),
        page: t(siteText, 'projects_table_page', lang),
        range: t(siteText, 'projects_table_range', lang),
        empty: t(siteText, 'projects_empty', lang),
        noMatch: t(siteText, 'projects_no_match', lang),
      }}
    />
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
        <Suspense
          fallback={
            <LoadingSpinner>
              <CarouselPlaceholder aspectRatio="wide" />
            </LoadingSpinner>
          }
        >
          <FeaturedProjects params={props.params} />
        </Suspense>
      </Section>
      <Section id="all-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<Skeleton h="9" w="64" mb="6" />}>
          <Heading params={props.params} textKey="projects_all_heading" id="all-projects" />
        </Suspense>
        <Suspense fallback={<ProjectsTableSkeleton />}>
          <AllProjects params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
