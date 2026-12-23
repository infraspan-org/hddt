import { Box, Button, Flex } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { marketOf } from '@/lib/i18n';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function HeroContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  const countryLogo = siteText?.hero_country_logos?.find((l) => l.market === marketOf(lang))?.url;
  return (
    <Section
      tone={tone}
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
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <Button asChild colorPalette="secondary" size="lg">
            <Link href={`/${lang}/contact-us`}>
              {t(siteText, 'hero_primary_button', lang)}
              <LuArrowUpRight />
            </Link>
          </Button>
          <Button asChild colorPalette="secondary" variant="outline" size="lg">
            <Link href={`/${lang}/projects`}>
              {t(siteText, 'hero_secondary_button', lang)}
              <LuArrowUpRight />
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
        {countryLogo && (
          <Box
            position="absolute"
            right="-3.5"
            bottom="-3.5"
            boxSize="36"
            borderWidth="xl"
            borderColor="white"
            borderRadius="md"
            overflow="hidden"
            bg="white"
          >
            <Image src={countryLogo} alt="" fill sizes="144px" style={{ objectFit: 'contain' }} />
          </Box>
        )}
      </Box>
    </Section>
  );
}

async function CmsHero({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <HeroContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function Hero({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<HeroContent lang={lang} tone={tone} />}>
      <CmsHero lang={lang} tone={tone} />
    </Suspense>
  );
}
