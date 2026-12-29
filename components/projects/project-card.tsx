import { Badge, Box, Card, Flex, Link as ChakraLink, Text } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';
import Link from 'next/link';
import { LuLink } from 'react-icons/lu';

import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import type { Project } from '@/sanity/lib/queries';
import { t, type SiteText } from '@/sanity/lib/siteText';

export function ProjectCard({
  project,
  lang,
  siteText,
  large = false,
}: {
  project: Project;
  lang: string;
  siteText?: SiteText;
  large?: boolean;
}) {
  const summary = localize(project.summary, lang);
  // Image on top for the large card, otherwise to the left from `sm` up
  const image = project.image && (
    <Box
      position="relative"
      flexShrink={0}
      bg="bg.emphasized"
      aspectRatio={large ? 'wide' : undefined}
      w={large ? 'full' : { base: 'full', sm: '40%' }}
      minH={large ? undefined : { base: '48', sm: 'full' }}
    >
      <Image
        src={project.image}
        alt=""
        fill
        sizes={large ? '(min-width: 62em) 50vw, 100vw' : '(min-width: 48em) 15vw, 100vw'}
        style={{ objectFit: 'cover' }}
      />
    </Box>
  );
  return (
    <Card.Root
      className="group"
      position="relative"
      overflow="hidden"
      h="100%"
      bg="bg"
      flexDirection={large ? 'column' : { base: 'column', sm: 'row' }}
    >
      {image}
      <Flex direction="column" flex="1" minW="0">
        <Card.Body gap="3">
          <Card.Title fontSize="xs" fontWeight="bold" textTransform="uppercase" color="fg.muted">
            {[project.country && countryName(project.country, lang), project.year].filter(Boolean).join(' · ')}
          </Card.Title>
          <Card.Description
            asChild
            color="fg"
            fontSize={large ? { base: '2xl', '2xl': '3xl' } : { base: 'xl', '2xl': '2xl' }}
          >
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
                <Badge
                  key={condition}
                  colorPalette="yellow"
                  variant="solid"
                  bg="yellow.700"
                  color="white"
                  fontWeight="bold"
                >
                  {condition}
                </Badge>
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
