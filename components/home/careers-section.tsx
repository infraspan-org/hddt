import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuBriefcase } from 'react-icons/lu';

import { contactPath } from '@/lib/contact/categories';
import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { CareersSkeleton } from './section-skeletons';

function CareersSectionContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  const image = siteText?.home_careers_image?.url;
  return (
    <Section id="careers" contentProps={{ direction: 'column', py: { base: 4, sm: 20 } }}>
      <Box
        position="relative"
        overflow="hidden"
        rounded="2xl"
        bg="gray.800"
        color="white"
        minH={{ base: 'calc(100vh - 7rem)', sm: '80vh', md: '80' }}
      >
        {image && <Image src={image} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />}
        <Box
          position="absolute"
          inset="0"
          bgGradient={{ base: 'to-b', md: 'to-r' }}
          gradientFrom="blackAlpha.800"
          gradientVia="blackAlpha.700"
          gradientTo="blackAlpha.400"
        />
        <Flex
          position="relative"
          h="full"
          minH="inherit"
          direction="column"
          justify={{ base: 'flex-start', md: 'center' }}
          gap="3"
          p={{ base: 8, md: 14 }}
          maxW={{ md: '2xl' }}
        >
          <SectionHeading
            href="#careers"
            fontSize={{ base: '2xl', md: '4xl' }}
            fontWeight="bold"
            lineHeight="short"
            scrollMarginTop="24"
          >
            {t(siteText, 'home_careers_card_heading', lang)}
          </SectionHeading>
          <Text fontSize={{ base: 'md', md: 'lg' }}>{t(siteText, 'home_careers_card_subtext', lang)}</Text>
          <Box>
            <Button asChild colorPalette="accent" size="lg" mt="4" variant="subtle" rounded="full">
              <Link href={`/${lang}${contactPath('careers')}`}>
                <LuBriefcase />
                {t(siteText, 'home_careers_button', lang)}
              </Link>
            </Button>
          </Box>
        </Flex>
      </Box>
    </Section>
  );
}

async function CmsCareersSection({ lang }: { lang: string }) {
  return <CareersSectionContent lang={lang} siteText={await getSiteText()} />;
}

export function CareersSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<CareersSkeleton />}>
      <CmsCareersSection lang={lang} />
    </Suspense>
  );
}
