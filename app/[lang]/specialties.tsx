import { Box, Card, Flex, Icon as ChakraIcon } from '@chakra-ui/react';
import Image from 'next/image';
import { Suspense } from 'react';
import { LuHandshake, LuLayoutTemplate, LuTrendingUp } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

// Lighter to darker from top to bottom, in both colour modes
const SPECIALTIES = [
  { key: 'specialty_1_title', Icon: LuTrendingUp, bg: { base: 'secondary.50', _dark: 'gray.900' } },
  { key: 'specialty_2_title', Icon: LuLayoutTemplate, bg: { base: 'secondary.100', _dark: 'gray.800' } },
  { key: 'specialty_3_title', Icon: LuHandshake, bg: { base: 'secondary.200', _dark: 'gray.700' } },
] as const;

function SpecialtiesContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="specialties"
      contentProps={{
        direction: { base: 'column', lg: 'row' },
        gap: { base: 7, lg: 12 },
        py: { base: 14, sm: 20 },
      }}
    >
      <Box
        flex="1"
        maxW={{ lg: '1/2' }}
        position="relative"
        minH={{ base: '72', lg: '0' }}
        overflow="hidden"
        borderRadius="md"
      >
        {siteText?.specialties_image?.url && (
          <Image
            src={siteText.specialties_image.url}
            alt=""
            fill
            sizes="(min-width: 62em) 50vw, 100vw"
            style={{ objectFit: 'cover' }}
          />
        )}
      </Box>
      <Flex flex="1" maxW={{ lg: '1/2' }} direction="column" align="stretch" minW="0">
        <SectionBullet href="#specialties" mb="4" alignSelf="flex-start">
          {t(siteText, 'specialties_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }} mb="7">
          {t(siteText, 'specialties_heading', lang)}
        </Box>
        <Flex direction="column" gap="2.5">
          {SPECIALTIES.map(({ key, Icon, bg }) => (
            <Card.Root key={key} flexDirection="row" alignItems="center" overflow="hidden" bg={bg}>
              <Flex align="center" justify="center" flexShrink={0} w="20" alignSelf="stretch" color="secondary.fg">
                <ChakraIcon size="2xl" aria-hidden>
                  <Icon />
                </ChakraIcon>
              </Flex>
              <Card.Body pl="0">
                <Card.Title asChild fontSize="lg">
                  <h3>{t(siteText, key, lang)}</h3>
                </Card.Title>
              </Card.Body>
            </Card.Root>
          ))}
        </Flex>
      </Flex>
    </Section>
  );
}

async function CmsSpecialties({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <SpecialtiesContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function Specialties({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<SpecialtiesContent lang={lang} tone={tone} />}>
      <CmsSpecialties lang={lang} tone={tone} />
    </Suspense>
  );
}
