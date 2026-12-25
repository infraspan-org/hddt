import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { Suspense } from 'react';
import { LuTruck } from 'react-icons/lu';

import { Section } from '@/components/section';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { HeroLogo } from './hero-logo';
import { HeroProjectsButton } from './hero-projects-button';

function HeroContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <Section
      id="home"
      position="relative"
      minH="calc(100lvh - 5rem)"
      contentProps={{
        direction: 'column',
        flex: '1',
        gap: { base: 6, sm: 8 },
        pt: { base: 6, sm: 8 },
        pb: { base: 10, sm: 14 },
      }}
    >
      <Flex flex="1" minH="48" />
      <HeroLogo navHeight={5} />
      <Flex direction="column" alignItems="center" textAlign="center" minW="0">
        <Box
          as="h1"
          mt="4"
          fontWeight="bold"
          fontSize={{ base: '4xl', sm: '5xl', xl: '6xl', '2xl': '7xl' }}
          maxW="20ch"
          lineHeight="none"
          overflowWrap="normal"
        >
          {t(siteText, 'hero_heading', lang)}
        </Box>
        <Text mt="5" fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted" maxW="48ch">
          {t(siteText, 'hero_subheading', lang)}
        </Text>
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <HeroProjectsButton label={t(siteText, 'hero_projects_button', lang)} />
          <Button asChild variant="ghost" colorPalette="secondary" size="xl">
            <a href="#capabilities">
              <LuTruck />
              {t(siteText, 'hero_primary_button', lang)}
            </a>
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}

async function CmsHero({ lang }: { lang: string }) {
  return <HeroContent lang={lang} siteText={await getSiteText()} />;
}

export function Hero({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<HeroContent lang={lang} />}>
      <CmsHero lang={lang} />
    </Suspense>
  );
}
