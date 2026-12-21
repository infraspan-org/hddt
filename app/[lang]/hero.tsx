import { Box, Button, Container, Flex } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function HeroContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <Flex
      as="section"
      id="home"
      direction="column"
      bg="secondary.subtle"
      minH={{ base: '100dvh', sm: '0' }}
      h={{ sm: '140' }}
    >
      <Container maxW="none" flex="1" minH="0" px="0" display="flex" flexDirection="column">
        <Flex
          mx={{ base: 5, sm: 9, md: 14 }}
          flex="1"
          minH="0"
          direction={{ base: 'column', sm: 'row' }}
          gap={{ base: 7, sm: 12 }}
          pt={{ base: 8, sm: 14 }}
          pb={{ base: 14, sm: 16 }}
        >
          <Flex flex="1" direction="column" align="flex-start" minW="0">
            <SectionBullet href="#home">{t(siteText, 'hero_bullet', lang)}</SectionBullet>
            <Box
              as="h1"
              fontWeight="bold"
              fontSize="clamp(2.7rem, 4.6vw, 4.6rem)"
              maxW="13ch"
              lineHeight="none"
              overflowWrap="normal"
            >
              {t(siteText, 'hero_heading', lang)}
            </Box>
            <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: '100%', sm: 'auto' }}>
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
          <Box flex="1" position="relative" minH={{ base: '72', sm: '0' }} borderRadius="md" overflow="hidden">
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
        </Flex>
      </Container>
    </Flex>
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
