import { Button, Flex, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuPhone } from 'react-icons/lu';

import { Section } from '@/components/ui/section';
import { SectionHeading } from '@/components/ui/section-heading';
import { contactPath } from '@/lib/contact/categories';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { ContactUsSkeleton } from './section-skeletons';

function ContactUsSectionContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <Section
      id="contact-us"
      contentProps={{
        direction: { base: 'column', md: 'row' },
        align: { md: 'flex-end' },
        gap: { base: 6, md: 12 },
        py: { base: 14, sm: 20 },
      }}
    >
      <Flex direction="column" align="flex-start" minW="0">
        <SectionHeading href="#contact-us" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_contact_us_heading', lang)}
        </SectionHeading>
        <Text mt="4" fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted" maxW="48ch">
          {t(siteText, 'home_contact_us_text', lang)}
        </Text>
      </Flex>
      <Button asChild colorPalette="accent" variant="solid" size="lg" ml={{ md: 'auto' }}>
        <Link href={`/${lang}${contactPath()}`}>
          <LuPhone />
          {t(siteText, 'home_contact_us_button', lang)}
        </Link>
      </Button>
    </Section>
  );
}

async function CmsContactUsSection({ lang }: { lang: string }) {
  return <ContactUsSectionContent lang={lang} siteText={await getSiteText()} />;
}

export function ContactUsSection({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<ContactUsSkeleton />}>
      <CmsContactUsSection lang={lang} />
    </Suspense>
  );
}
