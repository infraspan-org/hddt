import { Box, Button, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function NewsSectionContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="news"
      contentProps={{
        direction: { base: 'column', md: 'row' },
        align: { md: 'flex-end' },
        gap: { base: 6, md: 12 },
        py: { base: 14, sm: '20' },
        pb: { sm: '22' },
      }}
    >
      <Flex direction="column" align="flex-start" minW="0">
        <SectionBullet href="#news" mb="4">
          {t(siteText, 'home_news_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize="clamp(1.7rem, 2.5vw, 2.5rem)">
          {t(siteText, 'home_news_heading', lang)}
        </Box>
      </Flex>
      <Button asChild colorPalette="secondary" variant="outline" size="lg" ml={{ md: 'auto' }}>
        <Link href={`/${lang}/news`}>
          {t(siteText, 'home_news_button', lang)}
          <LuArrowUpRight />
        </Link>
      </Button>
    </Section>
  );
}

async function CmsNewsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <NewsSectionContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function NewsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<NewsSectionContent lang={lang} tone={tone} />}>
      <CmsNewsSection lang={lang} tone={tone} />
    </Suspense>
  );
}
