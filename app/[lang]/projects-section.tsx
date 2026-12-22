import { Box, Button, Card, Flex, Grid, Link as ChakraLink } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { marketOf } from '@/lib/i18n';
import { operationItems } from '@/lib/routes';
import { localize } from '@/sanity/lib/localize';
import { getFeaturedProjects, type FeaturedProject } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

type CardProps = { project: FeaturedProject; lang: string; siteText?: SiteText };

// Country names come from the footer's Site text, uppercased
function marketNames({ project, lang, siteText }: CardProps) {
  return (project.markets ?? [])
    .map((code) => operationItems.find((item) => item.country === code))
    .filter((item) => item !== undefined)
    .map((item) => t(siteText, item.key, lang).toUpperCase())
    .join(', ');
}

function ProjectLink({ project, lang, siteText }: CardProps) {
  return (
    <ChakraLink
      asChild
      fontSize="sm"
      fontWeight="bold"
      color="secondary.fg"
      _groupHover={{ textDecoration: 'underline' }}
      _hover={{ textDecoration: 'underline' }}
      _after={{ content: '""', position: 'absolute', inset: 0 }}
    >
      <Link href={`/${lang}/projects/${project.slug}`}>
        {t(siteText, 'home_projects_card_link', lang)}
        <LuArrowUpRight />
      </Link>
    </ChakraLink>
  );
}

function LargeProjectCard(props: CardProps) {
  const { project, lang } = props;
  return (
    <Card.Root className="group" position="relative" overflow="hidden" h="100%" gridRow={{ md: 'span 2' }}>
      <Box position="relative" aspectRatio={16 / 9} bg="bg.muted">
        {project.image && (
          <Image src={project.image} alt="" fill sizes="(min-width: 48em) 50vw, 100vw" style={{ objectFit: 'cover' }} />
        )}
      </Box>
      <Card.Body gap="2">
        <Card.Title fontSize="xs" fontWeight="bold" textTransform="uppercase">
          {marketNames(props)}
        </Card.Title>
        <Card.Description asChild color="fg" fontSize="clamp(1.5rem, 2.1vw, 2rem)" fontWeight="bold">
          <h3>{localize(project.title, lang)}</h3>
        </Card.Description>
      </Card.Body>
      <Card.Footer>
        <ProjectLink {...props} />
      </Card.Footer>
    </Card.Root>
  );
}

function SmallProjectCard(props: CardProps) {
  const { project, lang } = props;
  return (
    <Card.Root className="group" position="relative" flexDirection="row" overflow="hidden">
      <Box position="relative" flexShrink={0} w="200px" maxW="40%" bg="bg.muted">
        {project.image && <Image src={project.image} alt="" fill sizes="200px" style={{ objectFit: 'cover' }} />}
      </Box>
      <Flex direction="column" flex="1" minW="0">
        <Card.Body gap="2">
          <Card.Title fontSize="xs" fontWeight="bold" textTransform="uppercase">
            {marketNames(props)}
          </Card.Title>
          <Card.Description asChild color="fg" fontSize="clamp(1.5rem, 2.1vw, 2rem)" fontWeight="bold">
            <h3>{localize(project.title, lang)}</h3>
          </Card.Description>
        </Card.Body>
        <Card.Footer>
          <ProjectLink {...props} />
        </Card.Footer>
      </Flex>
    </Card.Root>
  );
}

function ProjectsSectionContent({
  lang,
  siteText,
  tone,
  projects = [],
}: {
  lang: string;
  siteText?: SiteText;
  tone?: SectionTone;
  projects?: FeaturedProject[];
}) {
  const [first, ...rest] = [...projects].sort((a, b) => a.featured_rank - b.featured_rank);
  return (
    <Section
      tone={tone}
      id="projects"
      contentProps={{ direction: 'column', py: { base: 14, sm: '20' }, pb: { sm: '22' } }}
    >
      <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }}>
        <Flex direction="column" align="flex-start" minW="0">
          <SectionBullet href="#projects" mb="4">
            {t(siteText, 'home_projects_bullet', lang)}
          </SectionBullet>
          <Box as="h2" fontSize="clamp(2rem, 3.5vw, 3.3rem)">
            {t(siteText, 'home_projects_heading', lang)}
          </Box>
        </Flex>
        <Button asChild colorPalette="secondary" variant="outline" size="lg" ml={{ md: 'auto' }}>
          <Link href={`/${lang}/projects`}>
            {t(siteText, 'home_projects_button', lang)}
            <LuArrowUpRight />
          </Link>
        </Button>
      </Flex>
      {first && (
        <Grid mt="8" gap="6" templateColumns={{ md: '1fr 1fr' }} templateRows={{ md: '1fr 1fr' }}>
          <LargeProjectCard project={first} lang={lang} siteText={siteText} />
          {rest.slice(0, 2).map((project) => (
            <SmallProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
          ))}
        </Grid>
      )}
    </Section>
  );
}

async function CmsProjectsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  const [siteText, projects] = await Promise.all([getSiteText(), getFeaturedProjects(marketOf(lang))]);
  return <ProjectsSectionContent lang={lang} siteText={siteText} tone={tone} projects={projects} />;
}

export function ProjectsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<ProjectsSectionContent lang={lang} tone={tone} />}>
      <CmsProjectsSection lang={lang} tone={tone} />
    </Suspense>
  );
}
