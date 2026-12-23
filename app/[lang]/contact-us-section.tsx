import { Box, Button, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuPhone } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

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
        <SectionBullet href="#contact-us" mb="4">
          {t(siteText, 'home_contact_us_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_contact_us_heading', lang)}
        </Box>
      </Flex>
      <Button asChild colorPalette="secondary" variant="solid" size="lg" ml={{ md: 'auto' }}>
        <Link href={`/${lang}/contact-us`}>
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
    <Suspense fallback={<ContactUsSectionContent lang={lang} />}>
      <CmsContactUsSection lang={lang} />
    </Suspense>
  );
}
