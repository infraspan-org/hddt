import { Box, Grid, Text } from '@chakra-ui/react';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { getStats, type Stats } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { CountUp } from './count-up';

function StatsContent({ lang, siteText, stats }: { lang: string; siteText?: SiteText; stats?: Stats }) {
  const cards = [
    { key: 'stats_crossings_label', value: stats?.crossings },
    { key: 'stats_length_label', value: stats?.length },
    { key: 'stats_countries_label', value: stats?.countries },
    { key: 'stats_locations_label', value: stats?.locations },
  ] as const;
  return (
    <Section id="stats" contentProps={{ direction: 'column', py: { base: 10, sm: 16 } }}>
      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={{ base: 4, md: 6 }}>
        {cards.map((card) => (
          <Box key={card.key} p={{ base: 5, md: 7 }} bg="bg.subtle" borderWidth="1px" rounded="lg">
            <Text
              fontSize={{ base: '4xl', md: '5xl', xl: '6xl' }}
              fontWeight="bold"
              color="secondary.fg"
              lineHeight="none"
              minH="1em"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {card.value != null && <CountUp value={card.value} lang={lang} />}
            </Text>
            <Text mt="3" color="fg.muted" fontSize={{ base: 'sm', md: 'md' }}>
              {t(siteText, card.key, lang)}
            </Text>
          </Box>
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
    <Suspense fallback={<StatsContent lang={lang} />}>
      <CmsStats lang={lang} />
    </Suspense>
  );
}
