import { Link as ChakraLink, Box, Flex, Grid } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowRight } from 'react-icons/lu';

import { Section } from '@/components/section';
import { CardCarousel } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';
import { ListEmptyState } from '@/components/list-empty-state';
import { SectionHeading } from '@/components/section-heading';
import { getFeaturedProjects, type Project } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { ProjectCard } from './project-card';
import { ProjectsSkeleton } from './section-skeletons';

function ProjectsSectionContent({
  lang,
  siteText,
  projects = [],
}: {
  lang: string;
  siteText?: SiteText;
  projects?: Project[];
}) {
  return (
    <Section id="projects" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }}>
        <Flex direction="column" align="flex-start" minW="0">
          <SectionHeading href="#projects" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'home_projects_heading', lang)}
          </SectionHeading>
        </Flex>
        <ChakraLink
          asChild
          fontWeight="bold"
          color="secondary.fg"
          ml={{ md: 'auto' }}
          _hover={{ textDecoration: 'underline' }}
        >
          <Link href={`/${lang}/projects`}>
            {t(siteText, 'home_projects_button', lang)}
            <LuArrowRight />
          </Link>
        </ChakraLink>
      </Flex>
      {projects.length === 0 && (
        <ListEmptyState mt="8" title={t(siteText, 'projects_empty', lang, 'No projects yet.')} />
      )}
      {projects.length > 0 && (
        <>
          <Box mt="8" display={{ md: 'none' }}>
            <CardCarousel
              labels={{
                previous: t(siteText, 'news_gallery_previous', lang),
                next: t(siteText, 'news_gallery_next', lang),
              }}
            >
              {projects.slice(0, 3).map((project) => (
                <Box key={project._id} {...carouselItemProps}>
                  <ProjectCard project={project} lang={lang} siteText={siteText} large />
                </Box>
              ))}
            </CardCarousel>
          </Box>
          <Grid mt="8" gap="6" templateColumns="3fr 2fr" display={{ base: 'none', md: 'grid' }}>
            <Box gridRow="span 2">
              <ProjectCard project={projects[0]} lang={lang} siteText={siteText} large />
            </Box>
            {projects.slice(1, 3).map((project) => (
              <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
            ))}
          </Grid>
        </>
      )}
    </Section>
  );
}

async function CmsProjectsSection({ lang }: { lang: string }) {
  const [siteText, projects] = await Promise.all([getSiteText(), getFeaturedProjects()]);
  return <ProjectsSectionContent lang={lang} siteText={siteText} projects={projects} />;
}

export function ProjectsSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <CmsProjectsSection lang={lang} />
    </Suspense>
  );
}
