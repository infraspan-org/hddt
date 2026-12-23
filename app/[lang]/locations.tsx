import { Box, type BoxProps, Card, Flex, IconButton, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { Section } from '@/components/section';
import { SectionBullet } from '@/components/section-bullet';
import { localize } from '@/sanity/lib/localize';
import { getCountries, type Country } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

// Marker positions are percentages of the 900 x 374 /world-map.svg
const MAP = { width: 900, height: 374 };

type Location = { slug: string; name: string; href: string; x: number | null; y: number | null; labelAbove: boolean };

// Concentric circles of a map marker, centred on the marker's position
function Layer({ size, bg, grow }: { size: BoxProps['boxSize']; bg: string; grow?: boolean }) {
  return (
    <Box
      position="absolute"
      top="50%"
      left="50%"
      transform="translate(-50%, -50%)"
      boxSize={size}
      rounded="full"
      bg={bg}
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

function WorldMap({ locations, label }: { locations: Location[]; label: string }) {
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
      {locations.map(({ slug, name, href, x, y, labelAbove }) => {
        if (x === null || y === null) return null;
        const position = {
          position: 'absolute' as const,
          left: `${x}%`,
          top: `${y}%`,
          boxSize: '0',
        };
        return (
          <ChakraLink
            asChild
            key={slug}
            className="group"
            {...position}
            color="inherit"
            _hover={{ textDecoration: 'none' }}
            _focusVisible={{ outline: 'none' }}
          >
            <Link href={href} aria-label={name}>
              <Layer size={{ base: 7, md: 11 }} bg="brand.fg/15" grow />
              <Layer size={{ base: 5, md: 7 }} bg="brand.fg/25" grow />
              <Layer size={{ base: 2, md: 2.5 }} bg="brand.fg" />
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
            </Link>
          </ChakraLink>
        );
      })}
    </Box>
  );
}

function LocationCard({ location, index, region }: { location: Location; index: number; region: string }) {
  const { name, href } = location;
  return (
    <Card.Root
      position="relative"
      bg={{ base: 'white', _dark: 'gray.900' }}
      flex="1"
      minW="0"
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      transition="transform 0.2s, box-shadow 0.2s, background-color 0.2s"
      _hover={{
        bg: { base: 'secondary.muted', _dark: 'gray.800' },
        boxShadow: 'md',
        transform: 'translate(4px, -4px)',
      }}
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
        <IconButton
          asChild
          rounded="full"
          variant="subtle"
          colorPalette="secondary"
          position="static"
          _after={{ content: '""', position: 'absolute', inset: 0 }}
        >
          <Link href={href} aria-label={name}>
            <LuArrowUpRight />
          </Link>
        </IconButton>
      </Card.Footer>
    </Card.Root>
  );
}

function LocationsContent({
  lang,
  siteText,
  countries = [],
}: {
  lang: string;
  siteText?: SiteText;
  countries?: Country[];
}) {
  const locations: Location[] = countries.map((country) => ({
    slug: country.slug,
    name: localize(country.name, lang, country.slug),
    href: `/${lang}/locations/${country.slug}`,
    x: country.mapX,
    y: country.mapY,
    labelAbove: country.labelAbove ?? false,
  }));
  return (
    <Section id="locations" contentProps={{ direction: 'column', gap: { base: 7, md: 10 }, py: { base: 14, sm: 20 } }}>
      <Flex direction="column" align="flex-start" minW="0">
        <SectionBullet href="#locations" mb="4">
          {t(siteText, 'home_locations_bullet', lang)}
        </SectionBullet>
        <Box as="h2" fontSize={{ base: '3xl', lg: '4xl', xl: '5xl' }}>
          {t(siteText, 'home_locations_heading', lang)}
        </Box>
      </Flex>
      <WorldMap locations={locations} label={t(siteText, 'home_locations_map_label', lang)} />
      <Flex direction={{ base: 'column', md: 'row' }} gap="4">
        {locations.map((location, index) => (
          <LocationCard
            key={location.slug}
            location={location}
            index={index}
            region={t(siteText, 'home_locations_region', lang)}
          />
        ))}
      </Flex>
    </Section>
  );
}

async function CmsLocations({ lang }: { lang: string }) {
  const [siteText, countries] = await Promise.all([getSiteText(), getCountries()]);
  return <LocationsContent lang={lang} siteText={siteText} countries={countries} />;
}

export function Locations({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<LocationsContent lang={lang} />}>
      <CmsLocations lang={lang} />
    </Suspense>
  );
}
