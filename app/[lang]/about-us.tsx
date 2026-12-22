import { Box, Flex, Link as ChakraLink, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function AboutUsContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="about-us"
      contentProps={{
        direction: { base: 'column', lg: 'row' },
        gap: { base: 7, lg: 12 },
        py: { base: 14, sm: '20' },
        pb: { sm: '22' },
      }}
    >
      <Flex flex="1" maxW={{ lg: '50%' }} direction="column" align="flex-start" minW="0">
        <SectionBullet href="#about-us" mb="4">
          {t(siteText, 'about_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize="clamp(2rem, 3.5vw, 3.3rem)" mb="7">
          {t(siteText, 'about_heading', lang)}
        </Box>
      </Flex>
      <Flex flex="1" maxW={{ lg: '50%' }} direction="column" align="flex-start" minW="0">
        <Text fontSize="clamp(1.24rem, 2.15vw, 1.75rem)" mb="6">
          {t(siteText, 'about_description', lang)}
        </Text>
        <ChakraLink
          asChild
          fontSize="lg"
          fontWeight="bold"
          color="secondary.fg"
          _hover={{ textDecoration: 'underline' }}
        >
          <Link href={`/${lang}/about-us`}>
            {t(siteText, 'about_button', lang)}
            <LuArrowUpRight />
          </Link>
        </ChakraLink>
      </Flex>
    </Section>
  );
}

async function CmsAboutUs({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <AboutUsContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function AboutUs({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<AboutUsContent lang={lang} tone={tone} />}>
      <CmsAboutUs lang={lang} tone={tone} />
    </Suspense>
  );
}
