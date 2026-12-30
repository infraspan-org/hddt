import { Box, Card, Flex, Link as ChakraLink, Tag, Text } from '@chakra-ui/react';
import { groundLabel, groundTagProps } from '@/components/ui/ground-tag';
import { CmsImage as Image } from '@/components/ui/cms-image';
import Link from 'next/link';
import { LuLink } from 'react-icons/lu';

import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import type { Project } from '@/sanity/lib/queries';
import { t, type SiteText } from '@/sanity/lib/siteText';

// large: image on top. compact: image on top on phones, to the left from `sm` up.
// The home page grid: featured is image-left on phones and image-on-top from `md` up; side is the opposite.
export type ProjectCardLayout = 'large' | 'compact' | 'featured' | 'side';

const largeTitle = { base: '2xl', '2xl': '3xl' };
const layouts = {
  large: {
    direction: 'column',
    image: { w: 'full', aspectRatio: 'wide' },
    sizes: '(min-width: 62em) 50vw, 100vw',
    title: largeTitle,
  },
  compact: {
    direction: { base: 'column', sm: 'row' },
    image: { w: { base: 'full', sm: '40%' }, minH: { base: '48', sm: 'full' } },
    sizes: '(min-width: 48em) 15vw, 100vw',
    title: { base: 'xl', '2xl': '2xl' },
  },
  featured: {
    direction: { base: 'row', md: 'column' },
    image: { w: { base: '40%', md: 'full' }, minH: { base: 'full', md: 'auto' }, aspectRatio: { md: 'wide' } },
    sizes: '(min-width: 48em) 60vw, 40vw',
    title: { base: 'xl', md: '2xl', '2xl': '3xl' },
  },
  side: {
    direction: { base: 'column', md: 'row' },
    image: { w: { base: 'full', md: '40%' }, minH: { md: 'full' }, aspectRatio: { base: '4/3', md: 'auto' } },
    sizes: '(min-width: 48em) 15vw, 50vw',
    title: { base: 'lg', md: 'xl', '2xl': '2xl' },
  },
} as const;

export function ProjectCard({
  project,
  lang,
  siteText,
  layout = 'compact',
}: {
  project: Project;
  lang: string;
  siteText?: SiteText;
  layout?: ProjectCardLayout;
}) {
  const summary = localize(project.summary, lang);
  const { direction, image: imageProps, sizes, title } = layouts[layout];
  // Narrow cards on phones get less padding
  const homeGrid = layout === 'featured' || layout === 'side';
  const image = project.image && (
    <Box position="relative" flexShrink={0} bg="bg.emphasized" {...imageProps}>
      <Image src={project.image} alt="" fill sizes={sizes} style={{ objectFit: 'cover' }} />
    </Box>
  );
  return (
    <Card.Root
      className="group"
      position="relative"
      overflow="hidden"
      h="100%"
      bg="bg"
      size={homeGrid ? { base: 'sm', md: 'md' } : undefined}
      flexDirection={direction}
    >
      {image}
      <Flex direction="column" flex="1" minW="0">
        <Card.Body gap="3">
          <Card.Title fontSize="xs" fontWeight="bold" textTransform="uppercase" color="fg.muted">
            {[project.country && countryName(project.country, lang), project.year].filter(Boolean).join(' · ')}
          </Card.Title>
          <Card.Description asChild color="fg" fontSize={title}>
            <h3>{localize(project.title, lang)}</h3>
          </Card.Description>
          {summary && <Text color="fg.muted">{summary}</Text>}
          {(project.length != null || project.pipe_duct) && (
            <Text fontSize={{ base: 'lg', '2xl': 'xl' }}>
              {project.length != null && (
                <Text as="span" fontWeight="semibold">
                  {project.length.toLocaleString(lang)} m
                </Text>
              )}
              {project.length != null && project.pipe_duct && ', '}
              {project.pipe_duct && <Text as="span">{project.pipe_duct}</Text>}
            </Text>
          )}
          {!!project.ground_conditions?.length && (
            <Flex wrap="wrap" gap="2">
              {project.ground_conditions.map((condition) => (
                <Tag.Root key={condition} size="sm" {...groundTagProps}>
                  <Tag.Label>{groundLabel(condition, lang)}</Tag.Label>
                </Tag.Root>
              ))}
            </Flex>
          )}
        </Card.Body>
        <Card.Footer>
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
              <LuLink />
              {t(siteText, 'projects_card_link', lang)}
            </Link>
          </ChakraLink>
        </Card.Footer>
      </Flex>
    </Card.Root>
  );
}
