import { Box, Card, Flex, Grid, Text } from '@chakra-ui/react';
import { Suspense } from 'react';
import { LuKeyRound, LuPackageCheck, LuTruck } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

const icons = [LuKeyRound, LuPackageCheck, LuTruck];

function MobiliseSectionContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  const steps = ([1, 2, 3] as const).map((n) => ({
    id: n,
    Icon: icons[n - 1],
    title: t(siteText, `mobilise_step_${n}_title`, lang),
    description: t(siteText, `mobilise_step_${n}_description`, lang),
  }));

  return (
    <Section id="mobilise" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Flex direction="column" align="flex-start" minW="0">
        <SectionHeading href="#mobilise" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_mobilise_heading', lang)}
        </SectionHeading>
        <Text mt="4" color="fg.muted" maxW="64ch" fontSize={{ base: 'md', xl: 'lg' }}>
          {t(siteText, 'home_mobilise_text', lang)}
        </Text>
      </Flex>
      <Grid mt="8" gap="6" templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }}>
        {steps.map(({ id, Icon, title, description }) => (
          <Card.Root key={id} variant="subtle" bg={{ base: 'gray.200', _dark: 'gray.950' }}>
            <Card.Body gap="3">
              <Box color="secondary.fg" display="inline-flex">
                <Icon size={40} aria-hidden />
              </Box>
              <Card.Title fontSize={{ base: 'xl', '2xl': '2xl' }} fontWeight="bold">
                {title}
              </Card.Title>
              <Card.Description fontSize={{ base: 'md', xl: 'lg' }}>{description}</Card.Description>
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>
    </Section>
  );
}

async function CmsMobiliseSection({ lang }: { lang: string }) {
  return <MobiliseSectionContent lang={lang} siteText={await getSiteText()} />;
}

export function MobiliseSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<MobiliseSectionContent lang={lang} />}>
      <CmsMobiliseSection lang={lang} />
    </Suspense>
  );
}
