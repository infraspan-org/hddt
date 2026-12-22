import { Box, type BoxProps, Card, Flex, IconButton, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section, type SectionTone } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { marketOf } from '@/lib/i18n';
import { operationItems } from '@/lib/routes';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

// Marker positions in the 900 x 374 viewBox of /world-map.svg
const MAP = { width: 900, height: 374 };
const MARKERS: Record<string, { x: number; y: number; labelAbove: boolean }> = {
  AU: { x: 785, y: 272.5, labelAbove: false },
  TH: { x: 702.5, y: 172.5, labelAbove: true },
  GY: { x: 302.5, y: 197.5, labelAbove: true },
};

// Country home page. Thailand keeps the visitor's language if they are already on a Thai site.
const hrefFor = (country: string, lang: string) => {
  if (marketOf(lang) === country) return `/${lang}`;
  return `/en-${country.toLowerCase()}`;
};

type Location = { country: string; name: string; href: string; current: boolean };

// Concentric circles of a map marker, centred on the marker's position
function Layer({ size, bg, grow, ring }: { size: BoxProps['boxSize']; bg: string; grow?: boolean; ring?: boolean }) {
  return (
    <Box
      position="absolute"
      top="50%"
      left="50%"
      transform="translate(-50%, -50%)"
      boxSize={size}
      rounded="full"
      bg={bg}
      outline={ring ? 'md' : undefined}
      outlineColor="bg"
      outlineOffset="0.5"
      transition="transform 0.2s"
      {...(grow
        ? {
            _groupHover: { transform: 'translate(-50%, -50%) scale(1.25)' },
            _groupFocusVisible: { transform: 'translate(-50%, -50%) scale(1.25)' },
          }
        : { _groupFocusVisible: { outline: 'md', outlineColor: 'brand.fg', outlineOffset: '1' } })}
    />
  );
}

function WorldMap({ locations, label, hereLabel }: { locations: Location[]; label: string; hereLabel: string }) {
  return (
    <Box
      role="group"
      aria-label={label}
      position="relative"
      w="full"
      style={{ aspectRatio: `${MAP.width} / ${MAP.height}` }}
    >
      <Box
        position="absolute"
        inset="0"
        bg={{ base: 'brand.solid/20', _dark: 'white/8' }}
        css={{
          maskImage: 'url(/world-map.svg)',
          maskSize: '100% 100%',
          maskRepeat: 'no-repeat',
        }}
      />
      {locations.map(({ country, name, href, current }) => {
        const { x, y, labelAbove } = MARKERS[country];
        const marker = (
          <>
            <Layer size={{ base: 7, md: 11 }} bg="brand.fg/15" grow />
            <Layer size={{ base: 5, md: 7 }} bg="brand.fg/25" grow />
            <Layer size={{ base: 2, md: 2.5 }} bg="brand.fg" ring={current} />
            <Box
              as="span"
              position="absolute"
              left="50%"
              transform="translateX(-50%)"
              {...(labelAbove ? { bottom: { base: 4, md: 7 } } : { top: { base: 4, md: 7 } })}
              fontSize={{ base: '2xs', md: 'sm' }}
              fontWeight="bold"
              whiteSpace="nowrap"
            >
              {name}
            </Box>
          </>
        );
        const position = {
          position: 'absolute' as const,
          left: `${(x / MAP.width) * 100}%`,
          top: `${(y / MAP.height) * 100}%`,
          boxSize: '0',
        };
        return current ? (
          <Box key={country} {...position} aria-current="location">
            {marker}
            {/* Styled like a tooltip, but placed with CSS so it's in the right spot from the first paint */}
            <Box
              position="absolute"
              left="50%"
              {...(labelAbove ? { top: '4' } : { bottom: '4' })}
              transform="translateX(-50%)"
              zIndex="docked"
              bg="bg.inverted"
              color="fg.inverted"
              px="2.5"
              py="1"
              borderRadius="l2"
              fontWeight="medium"
              textStyle="xs"
              boxShadow="md"
              whiteSpace="nowrap"
              _before={{
                content: '""',
                position: 'absolute',
                left: '50%',
                ...(labelAbove ? { top: '-1' } : { bottom: '-1' }),
                boxSize: '2',
                bg: 'inherit',
                transform: 'translateX(-50%) rotate(45deg)',
                zIndex: '-1',
              }}
            >
              {hereLabel}
            </Box>
          </Box>
        ) : (
          <ChakraLink
            asChild
            key={country}
            className="group"
            {...position}
            color="inherit"
            _hover={{ textDecoration: 'none' }}
            _focusVisible={{ outline: 'none' }}
          >
            <Link href={href} aria-label={name}>
              {marker}
            </Link>
          </ChakraLink>
        );
      })}
    </Box>
  );
}

function LocationCard({ location, index, region }: { location: Location; index: number; region: string }) {
  const { name, href, current } = location;
  // The current site looks the same as a hovered card, and is not a link
  const active = { bg: { base: 'secondary.muted', _dark: 'gray.800' } };
  const solid = { bg: 'secondary.solid', color: 'secondary.contrast', borderColor: 'secondary.solid' };
  return (
    <Card.Root
      className="group"
      position="relative"
      bg={current ? active.bg : { base: 'white', _dark: 'gray.900' }}
      flex="1"
      minW="0"
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      transition="background-color 0.2s"
      _hover={active}
    >
      <Card.Body gap="2">
        <Card.Title asChild fontSize="xs" fontWeight="bold" textTransform="uppercase">
          <small>{`${index + 1} / ${region}`}</small>
        </Card.Title>
        <Card.Description asChild color="fg" fontSize="2xl" fontWeight="bold">
          <strong>{name}</strong>
        </Card.Description>
      </Card.Body>
      <Card.Footer>
        {current ? (
          <IconButton asChild rounded="full" colorPalette="secondary" {...solid} aria-hidden>
            <span>
              <LuArrowUpRight />
            </span>
          </IconButton>
        ) : (
          <IconButton
            asChild
            rounded="full"
            variant="outline"
            colorPalette="secondary"
            transition="background-color 0.2s, color 0.2s"
            _groupHover={solid}
            _hover={solid}
            position="static"
            _after={{ content: '""', position: 'absolute', inset: 0 }}
          >
            <Link href={href} aria-label={name}>
              <LuArrowUpRight />
            </Link>
          </IconButton>
        )}
      </Card.Footer>
    </Card.Root>
  );
}

function LocationsContent({ lang, siteText, tone }: { lang: string; siteText?: SiteText; tone?: SectionTone }) {
  const locations: Location[] = operationItems.map(({ country, key }) => ({
    country,
    name: t(siteText, key, lang),
    href: hrefFor(country, lang),
    current: marketOf(lang) === country,
  }));
  return (
    <Section
      tone={tone}
      id="locations"
      contentProps={{ direction: 'column', gap: { base: 7, md: 10 }, py: { base: 14, sm: 20 } }}
    >
      <Flex direction="column" align="flex-start" minW="0">
        <SectionBullet href="#locations" mb="4">
          {t(siteText, 'home_locations_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_locations_heading', lang)}
        </Box>
      </Flex>
      <WorldMap
        locations={locations}
        label={t(siteText, 'home_locations_map_label', lang)}
        hereLabel={t(siteText, 'home_locations_you_are_here', lang)}
      />
      <Flex direction={{ base: 'column', md: 'row' }} gap="4">
        {locations.map((location, index) => (
          <LocationCard
            key={location.country}
            location={location}
            index={index}
            region={t(siteText, 'home_locations_region', lang)}
          />
        ))}
      </Flex>
    </Section>
  );
}

async function CmsLocations({ lang, tone }: { lang: string; tone?: SectionTone }) {
  return <LocationsContent lang={lang} siteText={await getSiteText()} tone={tone} />;
}

export function Locations({ lang, tone }: { lang: string; tone?: SectionTone; accent?: boolean }) {
  return (
    <Suspense fallback={<LocationsContent lang={lang} tone={tone} />}>
      <CmsLocations lang={lang} tone={tone} />
    </Suspense>
  );
}
