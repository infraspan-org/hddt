import { Box, Card, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

const CAPABILITIES = [1, 2, 3] as const;

function CapabilitiesContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="capabilities"
      contentProps={{ direction: 'column', py: { base: 14, sm: '20' }, pb: { sm: '22' } }}
    >
      <SectionBullet href="#capabilities" mb="4">
        {t(siteText, 'capabilities_bullet', lang)}
      </SectionBullet>
      <Box as="h2" fontSize="clamp(2rem, 3.5vw, 3.3rem)">
        {t(siteText, 'capabilities_heading', lang)}
      </Box>
      <Flex mt={{ base: 6, md: 8 }} gap="6" direction={{ base: 'column', md: 'row' }}>
        {CAPABILITIES.map((n) => {
          const image = siteText?.capability_images?.[n - 1];
          return (
            <Card.Root key={n} className="group" position="relative" flex="1" overflow="hidden">
              <Box position="relative" aspectRatio={16 / 9}>
                {image && (
                  <Image src={image} alt="" fill sizes="(min-width: 48em) 33vw, 100vw" style={{ objectFit: 'cover' }} />
                )}
              </Box>
              <Card.Body gap="2">
                <Card.Title fontSize="xs" fontWeight="medium" color="fg.muted">
                  {n}
                </Card.Title>
                <Card.Description asChild color="fg" fontSize="2xl" fontWeight="bold">
                  <h3>{t(siteText, `capability_${n}_description`, lang)}</h3>
                </Card.Description>
              </Card.Body>
              <Card.Footer>
                <ChakraLink
                  asChild
                  fontSize="sm"
                  fontWeight="bold"
                  color="secondary.fg"
                  _groupHover={{ textDecoration: 'underline' }}
                  _hover={{ textDecoration: 'underline' }}
                  _after={{ content: '""', position: 'absolute', inset: 0 }}
                >
                  <Link href={`/${lang}/about-us#capability-${n}`}>
                    {t(siteText, 'capabilities_link', lang)}
                    <LuArrowUpRight />
                  </Link>
                </ChakraLink>
              </Card.Footer>
            </Card.Root>
          );
        })}
      </Flex>
    </Section>
  );
}

async function CmsCapabilities({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <CapabilitiesContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function Capabilities({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<CapabilitiesContent lang={lang} tone={tone} />}>
      <CmsCapabilities lang={lang} tone={tone} />
    </Suspense>
  );
}
