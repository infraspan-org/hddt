import { Box, Flex, Link as ChakraLink, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function AboutUsContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <Section
      id="about-us"
      contentProps={{
        direction: { base: 'column', lg: 'row' },
        gap: { base: 7, lg: 12 },
        py: { base: 14, sm: 20 },
      }}
    >
      <Flex flex="1" direction="column" align="flex-start" minW="0">
        <SectionBullet href="#about-us" mb="4">
          {t(siteText, 'about_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'about_heading', lang)}
        </Box>
        <Text fontSize={{ base: 'xl', xl: '3xl' }} mt="8" mb="6">
          {t(siteText, 'about_description', lang)}
        </Text>
        <ChakraLink
          asChild
          fontSize="lg"
          fontWeight="bold"
          color="secondary.fg"
          _hover={{ textDecoration: 'underline' }}
        >
          <Link href={`/${lang}/about-us`}>{t(siteText, 'about_button', lang)}</Link>
        </ChakraLink>
      </Flex>
    </Section>
  );
}

async function CmsAboutUs({ lang }: { lang: string }) {
  return <AboutUsContent lang={lang} siteText={await getSiteText()} />;
}

export function AboutUs({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<AboutUsContent lang={lang} />}>
      <CmsAboutUs lang={lang} />
    </Suspense>
  );
}
