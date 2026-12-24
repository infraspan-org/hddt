import { Box, Button, Card, Text } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuUser } from 'react-icons/lu';

import { Section } from '@/components/section';
import { SectionHeading } from '@/components/section-heading';
import { getAboutPage } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function AboutUsContent({ lang, siteText, image }: { lang: string; siteText?: SiteText; image?: string | null }) {
  return (
    <Section id="about-us" contentProps={{ direction: 'column', align: 'center', py: { base: 4, sm: 20 } }}>
      <Card.Root
        w="full"
        maxW="3xl"
        overflow="hidden"
        variant="subtle"
        minH={{ base: 'calc(100dvh - 7rem)', sm: 'auto' }}
      >
        {image && (
          <Box position="relative" aspectRatio="2/1" bg="bg.emphasized" flexShrink={0}>
            <Image src={image} alt="" fill sizes="(min-width: 48em) 768px, 100vw" style={{ objectFit: 'cover' }} />
          </Box>
        )}
        <Card.Body
          gap="5"
          justifyContent={{ base: 'center', sm: 'flex-start' }}
          alignItems="center"
          textAlign="center"
          p={{ base: 6, md: 10 }}
        >
          <SectionHeading href="#about-us" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
            {t(siteText, 'about_heading', lang)}
          </SectionHeading>
          <Text fontSize={{ base: 'lg', xl: 'xl' }} color="fg.muted">
            {t(siteText, 'about_description', lang)}
          </Text>
          <Button asChild colorPalette="secondary" size="lg" mt="2" variant="outline" rounded="full">
            <Link href={`/${lang}/about-us`}>
              <LuUser />
              {t(siteText, 'about_button', lang)}
            </Link>
          </Button>
        </Card.Body>
      </Card.Root>
    </Section>
  );
}

async function CmsAboutUs({ lang }: { lang: string }) {
  const [siteText, about] = await Promise.all([getSiteText(), getAboutPage()]);
  const image = about?.tabs?.find((tab) => tab.image)?.image;
  return <AboutUsContent lang={lang} siteText={siteText} image={image} />;
}

export function AboutUs({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<AboutUsContent lang={lang} />}>
      <CmsAboutUs lang={lang} />
    </Suspense>
  );
}
