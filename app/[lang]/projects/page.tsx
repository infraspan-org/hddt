import { Grid, Link as ChakraLink, Table, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import Link from 'next/link';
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

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', { headingKey: 'projects_heading', title: 'Projects' });
}

async function ProjectLists({ params }: Pick<PageProps<'/[lang]/projects'>, 'params'>) {
  const { lang } = await params;
  const [siteText, featured, projects] = await Promise.all([getSiteText(), getProjectsPageFeatured(), getProjects()]);
  const columns = [
    'projects_label_year',
    'projects_label_country',
    'projects_label_project',
    'projects_label_crossing_id',
    'projects_label_pipe',
    'projects_label_duct',
    'projects_label_length',
    'projects_label_ground_conditions',
  ] as const;

  return (
    <>
      <Section id="featured-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <SectionHeading href="#featured-projects" fontSize={{ base: '2xl', lg: '3xl' }} mb="6">
          {t(siteText, 'projects_featured_heading', lang)}
        </SectionHeading>
        <Grid gap="6" templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
          {featured.map((project) => (
            <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
          ))}
        </Grid>
      </Section>
      <Section id="all-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <SectionHeading href="#all-projects" fontSize={{ base: '2xl', lg: '3xl' }} mb="6">
          {t(siteText, 'projects_all_heading', lang)}
        </SectionHeading>
        {projects.length === 0 ? (
          <Text>{t(siteText, 'projects_empty', lang)}</Text>
        ) : (
          <Table.ScrollArea borderWidth="1px" rounded="md">
            <Table.Root size="sm" interactive>
              <Table.Header>
                <Table.Row>
                  {columns.map((key) => (
                    <Table.ColumnHeader key={key} whiteSpace="nowrap">
                      {t(siteText, key, lang)}
                    </Table.ColumnHeader>
                  ))}
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {projects.map((project) => (
                  <Table.Row key={project._id}>
                    <Table.Cell>{project.year}</Table.Cell>
                    <Table.Cell>{project.country && countryName(project.country, lang)}</Table.Cell>
                    <Table.Cell fontWeight="bold">
                      <ChakraLink asChild color="secondary.fg">
                        <Link href={`/${lang}/projects/${project.slug}`}>{localize(project.title, lang)}</Link>
                      </ChakraLink>
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap">{project.crossing_id}</Table.Cell>
                    <Table.Cell>{project.pipe}</Table.Cell>
                    <Table.Cell>{project.duct}</Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      {project.length != null && `${project.length.toLocaleString(lang)} m`}
                    </Table.Cell>
                    <Table.Cell>{project.ground_conditions?.join(', ')}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}
      </Section>
    </>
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
      <Suspense>
        <ProjectLists params={props.params} />
      </Suspense>
    </main>
  );
}
