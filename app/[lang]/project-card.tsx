import { Card, DataList, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { LuLink } from 'react-icons/lu';

import { countryName } from '@/sanity/lib/countryCodes';
import { localize } from '@/sanity/lib/localize';
import type { Project } from '@/sanity/lib/queries';
import { t, type SiteText } from '@/sanity/lib/siteText';

export function ProjectCard({ project, lang, siteText }: { project: Project; lang: string; siteText?: SiteText }) {
  const specs = [
    { key: 'projects_label_pipe', value: project.pipe },
    { key: 'projects_label_duct', value: project.duct },
    { key: 'projects_label_length', value: project.length != null ? `${project.length.toLocaleString(lang)} m` : null },
  ] as const;
  return (
    <Card.Root className="group" position="relative" overflow="hidden" h="100%">
      <Card.Body gap="3">
        <Card.Title fontSize="xs" fontWeight="bold" textTransform="uppercase">
          {[project.country && countryName(project.country, lang), project.year].filter(Boolean).join(' · ')}
        </Card.Title>
        <Card.Description asChild color="fg" fontSize={{ base: 'xl', '2xl': '2xl' }} fontWeight="bold">
          <h3>{localize(project.title, lang)}</h3>
        </Card.Description>
        <DataList.Root size="sm" orientation="horizontal">
          {specs
            .filter((spec) => spec.value)
            .map((spec) => (
              <DataList.Item key={spec.key}>
                <DataList.ItemLabel>{t(siteText, spec.key, lang)}</DataList.ItemLabel>
                <DataList.ItemValue>{spec.value}</DataList.ItemValue>
              </DataList.Item>
            ))}
        </DataList.Root>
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
            {t(siteText, 'home_projects_card_link', lang)}
          </Link>
        </ChakraLink>
      </Card.Footer>
    </Card.Root>
  );
}
