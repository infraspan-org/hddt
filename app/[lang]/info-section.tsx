import { Box, Text } from '@chakra-ui/react';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';

// An anchored page section whose heading and text come from Site text
export async function InfoSection({
  id,
  params,
  headingKey,
  bulletKey,
  descriptionKey,
  children,
}: {
  id: string;
  params: Promise<{ lang: string }>;
  headingKey: SiteTextKey;
  bulletKey: SiteTextKey;
  descriptionKey: SiteTextKey;
  children?: React.ReactNode;
}) {
  const { lang } = await params;
  const siteText = await getSiteText();
  return (
    <Section id={id} reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
      <SectionBullet href={`#${id}`} mb="4" alignSelf="flex-start">
        {t(siteText, bulletKey, lang)}
      </SectionBullet>
      <Box as="h2" fontSize={{ base: '2xl', lg: '4xl' }} scrollMarginTop="24">
        {t(siteText, headingKey, lang)}
      </Box>
      <Text mt="4" fontSize={{ base: 'md', md: 'lg' }} color="fg.muted" maxW="4xl" whiteSpace="pre-line">
        {t(siteText, descriptionKey, lang)}
      </Text>
      {children}
    </Section>
  );
}
