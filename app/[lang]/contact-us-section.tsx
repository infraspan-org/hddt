import { Box, Button, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function ContactUsSectionContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  return (
    <Section
      tone={tone}
      id="contact-us"
      contentProps={{
        direction: { base: 'column', md: 'row' },
        align: { md: 'flex-end' },
        gap: { base: 6, md: 12 },
        py: { base: 14, sm: '20' },
        pb: { sm: '22' },
      }}
    >
      <Flex direction="column" align="flex-start" minW="0">
        <SectionBullet href="#contact-us" mb="4">
          {t(siteText, 'home_contact_us_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize="clamp(2rem, 3.5vw, 3.3rem)">
          {t(siteText, 'home_contact_us_heading', lang)}
        </Box>
      </Flex>
      <Button asChild colorPalette="secondary" variant="solid" size="lg" ml={{ md: 'auto' }}>
        <Link href={`/${lang}/contact-us`}>
          {t(siteText, 'home_contact_us_button', lang)}
          <LuArrowUpRight />
        </Link>
      </Button>
    </Section>
  );
}

async function CmsContactUsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <ContactUsSectionContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function ContactUsSection({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return (
    <Suspense fallback={<ContactUsSectionContent lang={lang} tone={tone} />}>
      <CmsContactUsSection lang={lang} tone={tone} />
    </Suspense>
  );
}
