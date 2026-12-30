import { Box, Button, Flex, Skeleton, SkeletonText, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuMessagesSquare } from 'react-icons/lu';

import { CmsImage } from '@/components/ui/cms-image';
import { Section, pageBackground } from '@/components/ui/section';
import { contactPath } from '@/lib/contact/categories';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { HeroVideo } from './hero-video';
import { HeroProjectsButton } from './hero-projects-button';

// Desktop: a wide, cinematic banner with the text below it. Mobile: the same media fills the hero behind a dark mask.
// A Mux video, when set, replaces the image. Its greyscale still shows until it plays.
function HeroFrame({
  image,
  videoId,
  children,
}: {
  image?: string | null;
  videoId?: string | null;
  children: React.ReactNode;
}) {
  return (
    <Flex
      id="home"
      position="relative"
      direction="column"
      minH={{ base: 'calc(100lvh - 5rem)', md: 'auto' }}
      bg={{ base: 'gray.900', md: pageBackground }}
      color={{ base: 'white', md: 'fg' }}
    >
      <Box
        position={{ base: 'absolute', md: 'relative' }}
        inset={{ base: '0', md: 'auto' }}
        w="full"
        aspectRatio={{ md: '21 / 9' }}
        maxH={{ md: 'max(20rem, calc(100lvh - 27rem))' }}
        overflow="hidden"
      >
        {videoId ? (
          <HeroVideo playbackId={videoId} />
        ) : (
          image && <CmsImage src={image} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover' }} />
        )}
        <Box position="absolute" inset="0" bg="blackAlpha.700" display={{ md: 'none' }} />
      </Box>
      <Section
        position="relative"
        flex="1"
        bg={{ base: 'transparent', md: pageBackground }}
        color="inherit"
        contentProps={{
          direction: 'column',
          flex: '1',
          justify: { base: 'flex-end', md: 'flex-start' },
          pt: { base: 6, sm: 8 },
          pb: { base: 10, sm: 14, md: 16 },
        }}
      >
        {children}
      </Section>
    </Flex>
  );
}

function HeroContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <HeroFrame image={siteText?.hero_image?.url} videoId={siteText?.hero_video_playback_id}>
      <Flex direction="column" minW="0">
        <Box
          as="h1"
          mt="4"
          fontWeight="bold"
          fontSize={{ base: '4xl', sm: '5xl', xl: '6xl', '2xl': '7xl' }}
          maxW="20ch"
          overflowWrap="normal"
        >
          {t(siteText, 'hero_heading', lang)}
        </Box>
        <Text
          mt="5"
          fontSize={{ base: 'xl', xl: '2xl' }}
          color={{ base: 'whiteAlpha.800', md: 'fg.muted' }}
          maxW="48ch"
        >
          {t(siteText, 'hero_subheading', lang)}
        </Text>
        <Flex mt="8" gap="3" direction={{ base: 'column', md: 'row' }} w={{ base: 'full', md: 'auto' }}>
          <HeroProjectsButton label={t(siteText, 'hero_projects_button', lang)} />
          <Button
            asChild
            variant={{ base: 'outline', md: 'ghost' }}
            colorPalette={{ md: 'secondary' }}
            color={{ base: 'white', md: 'colorPalette.fg' }}
            _hover={{ background: { base: 'gray.700', md: 'colorPalette.subtle' }, color: { md: 'colorPalette.fg' } }}
            size="2xl"
            order={{ base: '1', md: '2' }}
            border={{ md: 0 }}
            borderColor="white"
            borderWidth="medium"
          >
            <Link href={`/${lang}${contactPath()}`}>
              <LuMessagesSquare />
              {t(siteText, 'hero_primary_button', lang)}
            </Link>
          </Button>
        </Flex>
      </Flex>
    </HeroFrame>
  );
}

export function HeroSkeleton() {
  return (
    <HeroFrame>
      <Flex direction="column" minW="0">
        <Stack mt="4" gap="3" maxW="20ch" w="full">
          <Skeleton h={{ base: '10', sm: '12', xl: '14', '2xl': '16' }} />
          <Skeleton h={{ base: '10', sm: '12', xl: '14', '2xl': '16' }} w="3/4" />
        </Stack>
        <SkeletonText mt="5" noOfLines={2} gap="3" maxW="48ch" />
        <Flex mt="8" gap="3" direction={{ base: 'column', sm: 'row' }} w={{ base: 'full', sm: 'auto' }}>
          <Skeleton h="14" w={{ base: 'full', sm: '52' }} rounded="full" />
          <Skeleton h="14" w={{ base: 'full', sm: '52' }} rounded="full" />
        </Flex>
      </Flex>
    </HeroFrame>
  );
}

async function CmsHero({ lang }: { lang: string }) {
  const siteText = await getSiteText();
  return <HeroContent lang={lang} siteText={siteText} />;
}

export function Hero({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<HeroSkeleton />}>
      <CmsHero lang={lang} />
    </Suspense>
  );
}
