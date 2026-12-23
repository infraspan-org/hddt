import { Box, Button, Flex, Text } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuMessagesSquare } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function HeroContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <Section
      id="home"
      minH={{ base: 'dvh', sm: '0' }}
      h={{ sm: 'xl' }}
      contentProps={{
        direction: { base: 'column', sm: 'row' },
        gap: { base: 7, sm: 12 },
        pt: { base: 8, sm: 14 },
        pb: { base: 14, sm: 16 },
      }}
    >
      <Flex flex="1" maxW={{ sm: '1/2' }} direction="column" align="flex-start" minW="0">
        <SectionBullet href="#home">{t(siteText, 'hero_bullet', lang)}</SectionBullet>
        <Box
          as="h1"
          fontWeight="bold"
          fontSize={{ base: '5xl', xl: '6xl', '2xl': '7xl' }}
          maxW="13ch"
          lineHeight="none"
          overflowWrap="normal"
        >
          {t(siteText, 'hero_heading', lang)}
        </Box>
        <Text mt="5" fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted" maxW="32ch">
          {t(siteText, 'hero_subheading', lang)}
        </Text>
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <Button asChild colorPalette="secondary" size="xl">
            <Link href={`/${lang}/contact-us`}>
              <LuMessagesSquare />
              {t(siteText, 'hero_primary_button', lang)}
            </Link>
          </Button>
        </Flex>
      </Flex>
      <Box flex="1" maxW={{ sm: '1/2' }} position="relative" minH={{ base: '72', sm: '0' }}>
        <Box position="absolute" inset="0" overflow="hidden" borderRadius="md">
          {siteText?.hero_image?.url && (
            <Image
              src={siteText.hero_image.url}
              alt={t(siteText, 'hero_image_alt', lang)}
              fill
              preload
              sizes="(min-width: 480px) 50vw, 100vw"
              style={{ objectFit: 'cover' }}
            />
          )}
        </Box>
      </Box>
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
