import { Box, Button, Card, Text } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/cms-image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuUser } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { sampleImage } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { AboutUsSkeleton } from './section-skeletons';

function AboutUsContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  const image =
    siteText?.about_image?.url ?? (process.env.NODE_ENV === 'development' ? sampleImage('#0f766e', '#134e4a') : null);
  return (
    <Section id="about-us" contentProps={{ direction: 'column', align: 'center', py: { base: 4, sm: 20 } }}>
      <Card.Root w="full" overflow="hidden" variant="subtle" minH={{ base: 'calc(100vh - 7rem)', sm: 'auto' }}>
        {image && (
          <Box
            position="relative"
            flex={{ base: '1 1 0', sm: 'none' }}
            minH={{ base: '0', sm: 'auto' }}
            aspectRatio={{ sm: '2/1' }}
            bg="bg.emphasized"
          >
            <Image src={image} alt="" fill sizes="(min-width: 48em) 768px, 100vw" style={{ objectFit: 'cover' }} />
          </Box>
        )}
        <Card.Body
          gap="5"
          flex={{ base: '1 1 0', sm: '1' }}
          justifyContent={{ base: 'center', sm: 'flex-start' }}
          p={{ base: 6, md: 10 }}
        >
          <SectionHeading href="#about-us" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'about_heading', lang)}
          </SectionHeading>
          <Text fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted">
            {t(siteText, 'about_description', lang)}
          </Text>
          <Box>
            <Button asChild colorPalette="secondary" size="lg" mt="2" variant="outline" rounded="full">
              <Link href={`/${lang}/about-us`}>
                <LuUser />
                {t(siteText, 'about_button', lang)}
              </Link>
            </Button>
          </Box>
        </Card.Body>
      </Card.Root>
    </Section>
  );
}

async function CmsAboutUs({ lang }: { lang: string }) {
  return <AboutUsContent lang={lang} siteText={await getSiteText()} />;
}

export function AboutUs({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<AboutUsSkeleton />}>
      <CmsAboutUs lang={lang} />
    </Suspense>
  );
}
