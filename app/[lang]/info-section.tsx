import { Text } from '@chakra-ui/react';

import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';

// An anchored page section whose heading and text come from Site text
export async function InfoSection({
  id,
  params,
  headingKey,
  descriptionKey,
  children,
}: {
  id: string;
  params: Promise<{ lang: string }>;
  headingKey: SiteTextKey;
  descriptionKey: SiteTextKey;
  children?: React.ReactNode;
}) {
  const { lang } = await params;
  const siteText = await getSiteText();
  return (
    <Section id={id} reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
      <SectionHeading href={`#${id}`} fontSize={{ base: '2xl', lg: '4xl' }} fontWeight="medium">
        {t(siteText, headingKey, lang)}
      </SectionHeading>
      <Text mt="4" fontSize={{ base: 'md', md: 'lg' }} color="fg.muted" maxW="4xl" whiteSpace="pre-line">
        {t(siteText, descriptionKey, lang)}
      </Text>
      {children}
    </Section>
  );
}
