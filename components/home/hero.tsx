import { Box, Button, Flex, Skeleton, SkeletonText, Stack, Text } from '@chakra-ui/react';
import { Suspense } from 'react';
import { LuMessagesSquare } from 'react-icons/lu';

import { Section } from '@/components/ui/section';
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
      <Flex direction="column" minW="0">
        <Box
          as="h1"
          mt="4"
          fontWeight="bold"
          fontSize={{ base: '4xl', sm: '5xl', xl: '6xl', '2xl': '7xl' }}
          maxW="20ch"
          overflowWrap="normal"
        >
          {t(siteText, 'hero_heading', lang)}
        </Box>
        <Text mt="5" fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted" maxW="48ch">
          {t(siteText, 'hero_subheading', lang)}
        </Text>
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <HeroProjectsButton label={t(siteText, 'hero_projects_button', lang)} />
          <Button asChild variant="ghost" colorPalette="secondary" size="2xl" order={{ base: '1', sm: '2' }}>
            <a href={`/${lang}/contact-us`}>
              <LuMessagesSquare />
              {t(siteText, 'hero_primary_button', lang)}
            </a>
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}

export function HeroSkeleton() {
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
      <Flex direction="column" minW="0">
        <Stack mt="4" gap="3" maxW="20ch" w="full">
          <Skeleton h={{ base: '10', sm: '12', xl: '14', '2xl': '16' }} />
          <Skeleton h={{ base: '10', sm: '12', xl: '14', '2xl': '16' }} w="3/4" />
        </Stack>
        <SkeletonText mt="5" noOfLines={2} gap="3" maxW="48ch" />
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <Skeleton h="14" w={{ base: 'full', sm: '52' }} rounded="full" />
          <Skeleton h="14" w={{ base: 'full', sm: '52' }} rounded="full" />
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
    <Suspense fallback={<HeroSkeleton />}>
      <CmsHero lang={lang} />
    </Suspense>
  );
}
