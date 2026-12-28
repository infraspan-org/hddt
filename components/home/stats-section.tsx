import { Card, Grid, Text } from '@chakra-ui/react';
import { Suspense } from 'react';

import { Section } from '@/components/ui/section';
import { getStats, type Stats } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { CountUp } from './count-up';
import { StatsSkeleton } from './section-skeletons';

function StatsContent({ lang, siteText, stats }: { lang: string; siteText?: SiteText; stats?: Stats }) {
  const cards = [
    { key: 'stats_crossings_label', value: stats?.crossings },
    { key: 'stats_length_label', value: stats?.length },
    { key: 'stats_countries_label', value: stats?.countries },
    { key: 'stats_locations_label', value: stats?.locations },
  ] as const;
  return (
    <Section id="stats" contentProps={{ direction: 'column', py: { base: 10, sm: 16 } }}>
      <Grid
        templateColumns={{ base: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }}
        gap={{ base: 4, md: 6 }}
      >
        {cards.map((card) => (
          <Card.Root key={card.key} variant="elevated" h="full">
            <Card.Body p={{ base: 5, md: 7 }} gap="0" flex="1">
              <Text
                fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }}
                fontWeight="bold"
                color="secondary.fg"
                lineHeight="none"
                minH="1em"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {card.value != null && <CountUp value={card.value} lang={lang} />}
                {card.key === 'stats_length_label' && (
                  <Text as="span" ml="1.5" fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold">
                    {t(siteText, 'stats_length_unit', lang)}
                  </Text>
                )}
              </Text>
              <Text
                mt="auto"
                pt="3"
                color="fg.muted"
                fontWeight="semibold"
                fontSize={{ base: 'xl', sm: 'sm', md: 'lg' }}
              >
                {t(siteText, card.key, lang)}
              </Text>
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>
    </Section>
  );
}

async function CmsStats({ lang }: { lang: string }) {
  const [siteText, stats] = await Promise.all([getSiteText(), getStats()]);
  return <StatsContent lang={lang} siteText={siteText} stats={stats} />;
}

export function StatsSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<StatsSkeleton />}>
      <CmsStats lang={lang} />
    </Suspense>
  );
}
