import { Box, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowRight, LuLayers } from 'react-icons/lu';

import { CardCarousel } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';
import { ListEmptyState } from '@/components/list-empty-state';
import { RichText, type RichTextValue } from '@/components/rich-text';
import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getAboutPage, type AboutCapability } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { CapabilityCard } from './capability-card';
import { CapabilitiesSkeleton } from './section-skeletons';

// The home cards show only the opening paragraph; the full text is on the Capabilities page
function firstParagraph(value: RichTextValue): RichTextValue {
  if (typeof value === 'string') return value.split(/\n\s*\n/)[0];
  if (!value) return value;
  const first = value.find((block) => block._type === 'block' && !('listItem' in block)) ?? value[0];
  return first ? [first] : null;
}

function CapabilitiesSectionContent({
  lang,
  siteText,
  capabilities = [],
}: {
  lang: string;
  siteText?: SiteText;
  capabilities?: AboutCapability[];
}) {
  return (
    <Section id="capabilities" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }}>
        <SectionHeading href="#capabilities" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_capabilities_heading', lang, 'Capabilities')}
        </SectionHeading>
        <ChakraLink
          asChild
          fontWeight="bold"
          color="secondary.fg"
          ml={{ md: 'auto' }}
          _hover={{ textDecoration: 'underline' }}
        >
          <Link href={`/${lang}/capabilities`}>
            {t(siteText, 'home_capabilities_button', lang, 'View all capabilities')}
            <LuArrowRight />
          </Link>
        </ChakraLink>
      </Flex>
      <Box mt="8">
        {capabilities.length === 0 ? (
          <ListEmptyState
            icon={<LuLayers />}
            title={t(siteText, 'capabilities_empty', lang, 'Capabilities coming soon.')}
          />
        ) : (
          <CardCarousel
            hideArrowsFrom={capabilities.length <= 3 ? 'lg' : undefined}
            labels={{
              previous: t(siteText, 'news_gallery_previous', lang, 'Previous'),
              next: t(siteText, 'news_gallery_next', lang, 'Next'),
            }}
          >
            {capabilities.map((capability) => (
              <CapabilityCard
                key={capability._key}
                {...carouselItemProps}
                capability={{
                  key: capability._key,
                  title: localize(capability.title, lang),
                  image: capability.image,
                  content: (
                    <Box
                      css={{
                        '& p': {
                          display: '-webkit-box',
                          WebkitBoxOrient: 'vertical',
                          WebkitLineClamp: 3,
                          overflow: 'hidden',
                        },
                      }}
                    >
                      <RichText value={firstParagraph(localizeBlocks(capability.content, lang))} />
                    </Box>
                  ),
                }}
              />
            ))}
          </CardCarousel>
        )}
      </Box>
    </Section>
  );
}

async function CmsCapabilitiesSection({ lang }: { lang: string }) {
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage()]);
  return <CapabilitiesSectionContent lang={lang} siteText={siteText} capabilities={about?.capabilities ?? []} />;
}

export function CapabilitiesSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<CapabilitiesSkeleton />}>
      <CmsCapabilitiesSection lang={lang} />
    </Suspense>
  );
}
