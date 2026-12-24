import { Box, Button, Flex, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { Suspense } from 'react';
import { LuArrowDown, LuTruck } from 'react-icons/lu';

import { Section } from '@/components/section';
import { sampleImage } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function HeroContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  // `next dev` doesn't load site text from Sanity, so show a placeholder there
  const heroImage =
    siteText?.hero_image?.url ?? (process.env.NODE_ENV === 'development' ? sampleImage('#0f766e', '#1e3a8a') : null);
  return (
    <Section
      id="home"
      minH="calc(100dvh - 5rem)"
      contentProps={{
        direction: 'column',
        flex: '1',
        gap: { base: 6, sm: 8 },
        pt: { base: 6, sm: 8 },
        pb: { base: 10, sm: 14 },
      }}
    >
      <Box flex="1" position="relative" minH="48">
        <Box position="absolute" inset="0" overflow="hidden" borderRadius="md">
          {heroImage && (
            <Image
              src={heroImage}
              alt={t(siteText, 'hero_image_alt', lang)}
              fill
              preload
              sizes="100vw"
              style={{ objectFit: 'cover' }}
            />
          )}
        </Box>
      </Box>
      <Flex direction="column" minW="0">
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
          <Button asChild colorPalette="secondary" size="xl">
            <a href="#projects">
              <Box
                as="span"
                display="inline-flex"
                animation="bounce 1.6s infinite"
                _motionReduce={{ animation: 'none' }}
              >
                <LuArrowDown />
              </Box>
              {t(siteText, 'hero_projects_button', lang)}
            </a>
          </Button>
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
