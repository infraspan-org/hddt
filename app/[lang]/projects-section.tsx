import { Box, Button, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function ProjectsSectionContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="projects"
      contentProps={{
        direction: { base: 'column', md: 'row' },
        align: { md: 'flex-end' },
        gap: { base: 6, md: 12 },
        py: { base: 14, sm: '20' },
        pb: { sm: '22' },
      }}
    >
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
    </Section>
  );
}

async function CmsProjectsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <ProjectsSectionContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function ProjectsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<ProjectsSectionContent lang={lang} tone={tone} />}>
      <CmsProjectsSection lang={lang} tone={tone} />
    </Suspense>
  );
}
