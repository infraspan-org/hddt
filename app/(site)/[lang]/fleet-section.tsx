import { Box, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowRight, LuTruck } from 'react-icons/lu';

import { ListEmptyState } from '@/components/list-empty-state';
import { Section, pageBackground } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { getEquipment, type Equipment } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { EquipmentMarquee } from './equipment-marquee';
import { FleetSkeleton } from './section-skeletons';

function FleetSectionContent({
  lang,
  siteText,
  equipment = [],
}: {
  lang: string;
  siteText?: SiteText;
  equipment?: Equipment[];
}) {
  const hasImages = equipment.some((item) => item.image);
  return (
    <>
      <Section
        id="fleet"
        contentProps={{
          direction: 'column',
          pt: { base: 14, sm: 20 },
          pb: hasImages ? undefined : { base: 14, sm: 20 },
        }}
      >
        <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }}>
          <SectionHeading href="#fleet" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'home_fleet_heading', lang, 'Fleet & Equipment')}
          </SectionHeading>
          <ChakraLink
            asChild
            fontWeight="bold"
            color="secondary.fg"
            ml={{ md: 'auto' }}
            _hover={{ textDecoration: 'underline' }}
          >
            <Link href={`/${lang}/fleet-and-equipment`}>
              {t(siteText, 'home_fleet_button', lang, 'View our fleet')}
              <LuArrowRight />
            </Link>
          </ChakraLink>
        </Flex>
        {!hasImages && (
          <ListEmptyState
            mt="8"
            icon={<LuTruck />}
            title={t(
              siteText,
              'fleet_our_fleet_empty',
              lang,
              t(siteText, 'fleet_empty', lang, 'Our fleet is coming soon.')
            )}
          />
        )}
      </Section>
      {/* Edge to edge, outside the page margins */}
      {hasImages && (
        <Box bg={pageBackground} pb={{ base: 14, sm: 20 }}>
          <EquipmentMarquee equipment={equipment} />
        </Box>
      )}
    </>
  );
}

async function CmsFleetSection({ lang }: { lang: string }) {
  const [siteText, equipment] = await Promise.all([getSiteText(), getEquipment()]);
  return <FleetSectionContent lang={lang} siteText={siteText} equipment={equipment} />;
}

export function FleetSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<FleetSkeleton />}>
      <CmsFleetSection lang={lang} />
    </Suspense>
  );
}
