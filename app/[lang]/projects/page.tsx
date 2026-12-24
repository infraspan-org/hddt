import { Box, Grid, Link as ChakraLink, Table, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { fixedPageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import { getFeaturedProjects, getProjects } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../page-header';
import { ProjectCard } from '../project-card';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', { headingKey: 'projects_heading', title: 'Projects' });
}

async function ProjectLists({ params }: Pick<PageProps<'/[lang]/projects'>, 'params'>) {
  const { lang } = await params;
  const [siteText, featured, projects] = await Promise.all([getSiteText(), getFeaturedProjects(), getProjects()]);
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
        <SectionBullet href="#featured-projects" mb="4" alignSelf="flex-start">
          {t(siteText, 'projects_featured_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '2xl', lg: '3xl' }} mb="6">
          {t(siteText, 'projects_featured_heading', lang)}
        </Box>
        <Grid gap="6" templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
          {featured.map((project) => (
            <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
          ))}
        </Grid>
      </Section>
      <Section id="all-projects" reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
        <SectionBullet href="#all-projects" mb="4" alignSelf="flex-start">
          {t(siteText, 'projects_all_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '2xl', lg: '3xl' }} mb="6" scrollMarginTop="24">
          {t(siteText, 'projects_all_heading', lang)}
        </Box>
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
        bulletKey="home_projects_bullet"
        heading={{ textKey: 'projects_heading' }}
      />
      <Suspense>
        <ProjectLists params={props.params} />
      </Suspense>
    </main>
  );
}
