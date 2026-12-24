import { Grid, Skeleton } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { fixedPageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getProjects, getProjectsPageFeatured } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { ProjectCard } from '../project-card';
import { ProjectsGrid, ProjectsGridSkeleton } from './projects-grid';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', { headingKey: 'projects_heading', title: 'Projects' });
}

type Params = Pick<PageProps<'/[lang]/projects'>, 'params'>;

const featuredColumns = { base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' };

async function FeaturedProjects({ params }: Params) {
  const { lang } = await params;
  const [siteText, featured] = await Promise.all([getSiteText(), getProjectsPageFeatured()]);
  if (featured.length === 0) return null;
  return (
    <Grid gap="6" templateColumns={featuredColumns}>
      {featured.map((project) => (
        <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
      ))}
    </Grid>
  );
}

async function AllProjects({ params }: Params) {
  const { lang } = await params;
  const [siteText, projects] = await Promise.all([getSiteText(), getProjects()]);

  const countries = [...new Set(projects.map((project) => project.country).filter((code) => !!code))]
    .map((code) => ({ value: code!, label: countryName(code, lang) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  const grounds = [...new Set(projects.flatMap((project) => project.ground_conditions ?? []))].sort((a, b) =>
    a.localeCompare(b, lang)
  );

  return (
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
        ground: t(siteText, 'projects_label_ground_conditions', lang),
        groundPlaceholder: t(siteText, 'projects_filter_ground_placeholder', lang, 'Any ground'),
        reset: t(siteText, 'projects_filter_reset', lang, 'Reset filters'),
        end: t(siteText, 'news_end', lang),
        backToTop: t(siteText, 'news_back_to_top', lang),
        empty: t(siteText, 'projects_empty', lang),
        noMatch: t(siteText, 'projects_no_match', lang, 'No projects match your filters.'),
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
    <SectionHeading href={`#${id}`} fontSize={{ base: '2xl', lg: '3xl' }} mb="6" fontWeight="medium">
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
            <Grid gap="6" templateColumns={featuredColumns}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} h="72" rounded="md" />
              ))}
            </Grid>
          }
        >
          <FeaturedProjects params={props.params} />
        </Suspense>
      </Section>
      <Section id="all-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <Suspense fallback={<Skeleton h="9" w="64" mb="6" />}>
          <Heading params={props.params} textKey="projects_all_heading" id="all-projects" />
        </Suspense>
        <Suspense fallback={<ProjectsGridSkeleton />}>
          <AllProjects params={props.params} />
        </Suspense>
      </Section>
    </main>
  );
}
