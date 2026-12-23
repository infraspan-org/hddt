import { Box, Card, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { marketOf } from '@/lib/i18n';
import { localize } from '@/sanity/lib/localize';
import { getAboutPage, type AboutCapability } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function CapabilitiesContent({
  lang,
  siteText,
  tone,
  capabilities = [],
}: {
  lang: string;
  siteText?: SiteText;
  tone?: SectionTone;
  capabilities?: AboutCapability[];
}) {
  return (
    <Section tone={tone} id="capabilities" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Box>
        <SectionBullet href="#capabilities" mb="4">
          {t(siteText, 'capabilities_bullet', lang)}
        </SectionBullet>
      </Box>
      <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
        {t(siteText, 'capabilities_heading', lang)}
      </Box>
      {capabilities.length > 0 && (
        <Flex mt={{ base: 6, md: 8 }} gap="6" direction={{ base: 'column', md: 'row' }}>
          {capabilities.map((capability, index) => (
            <Card.Root key={capability._key} className="group" position="relative" flex="1" overflow="hidden">
              <Box position="relative" aspectRatio="wide">
                {capability.image && (
                  <Image
                    src={capability.image}
                    alt=""
                    fill
                    sizes="(min-width: 48em) 33vw, 100vw"
                    style={{ objectFit: 'cover' }}
                  />
                )}
              </Box>
              <Card.Body gap="2">
                <Card.Title fontSize="xs" fontWeight="medium" color="fg.muted">
                  {index + 1}
                </Card.Title>
                <Card.Description asChild color="fg" fontSize="2xl" fontWeight="bold">
                  <h3>{localize(capability.title, lang)}</h3>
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
                  <Link href={`/${lang}/about-us#capability-${index + 1}`}>
                    {t(siteText, 'capabilities_link', lang)}
                    <LuArrowUpRight />
                  </Link>
                </ChakraLink>
              </Card.Footer>
            </Card.Root>
          ))}
        </Flex>
      )}
    </Section>
  );
}

// The capabilities are the ones on this country's About Us page
async function CmsCapabilities({ lang, tone }: { lang: string; tone?: SectionTone }) {
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage(marketOf(lang))]);
  return <CapabilitiesContent lang={lang} siteText={siteText} tone={tone} capabilities={about?.capabilities ?? []} />;
}

export function Capabilities({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<CapabilitiesContent lang={lang} tone={tone} />}>
      <CmsCapabilities lang={lang} tone={tone} />
    </Suspense>
  );
}
