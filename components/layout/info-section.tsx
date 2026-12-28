import { Skeleton, SkeletonText, Text } from '@chakra-ui/react';

import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';

// Same layout as InfoSection, shown while the Site texts load
export function InfoSectionSkeleton({ children }: { children?: React.ReactNode }) {
  return (
    <Section reveal={false} contentProps={{ direction: 'column', py: { base: 8, sm: 12 } }}>
      <Skeleton h={{ base: '8', lg: '10' }} w={{ base: '3/5', md: '80' }} />
      <SkeletonText mt="4" noOfLines={3} gap="3" maxW="4xl" />
      {children}
    </Section>
  );
}

// An anchored page section whose heading and text come from Site texts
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
      <SectionHeading href={`#${id}`} fontSize={{ base: '2xl', lg: '4xl' }}>
        {t(siteText, headingKey, lang)}
      </SectionHeading>
      <Text mt="4" fontSize={{ base: 'md', md: 'lg' }} color="fg.muted" maxW="4xl" whiteSpace="pre-line">
        {t(siteText, descriptionKey, lang)}
      </Text>
      {children}
    </Section>
  );
}
