import { Box, Link as ChakraLink, Flex, Grid } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowRight } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getFeaturedProjects, type Project } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { ProjectCard } from './project-card';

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
          <SectionBullet href="#projects" mb="4">
            {t(siteText, 'home_projects_bullet', lang)}
          </SectionBullet>
          <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'home_projects_heading', lang)}
          </Box>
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
      {projects.length > 0 && (
        <Grid mt="8" gap="6" templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
          {projects.slice(0, 6).map((project) => (
            <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
          ))}
        </Grid>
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
    <Suspense fallback={<ProjectsSectionContent lang={lang} />}>
      <CmsProjectsSection lang={lang} />
    </Suspense>
  );
}
