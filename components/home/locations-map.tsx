'use client';

import {
  Avatar,
  Box,
  Button,
  Card,
  Drawer,
  Flex,
  HStack,
  IconButton,
  LinkBox,
  LinkOverlay,
  Portal,
  Text,
  Tooltip,
  useBreakpointValue,
} from '@chakra-ui/react';
import Link from 'next/link';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { CardCarousel } from '@/components/ui/card-carousel';
import { splitImageUrl } from '@/lib/image';
import { fill } from '@/lib/template';

// Marker positions are percentages of the 900 x 374 /world-map.svg
const MAP = { width: 900, height: 374 };

export type MapLocation = {
  slug: string;
  name: string;
  x: number;
  y: number;
  image: string | null;
  // Shown in place of the image when there is none
  emoji: string | null;
  // Present when HDDT operates in the country
  page?: { href: string; summary: string | null };
  project?: { title: string; summary: string | null; href: string };
};

export type MapLabels = {
  map: string;
  visit: string;
  project: string;
  legendOperations: string;
  legendProjects: string;
  close: string;
  previous: string;
  next: string;
};

const cardId = (slug: string) => `location-card-${slug}`;

// The circle around a hovered marker
function Halo({ size, bg, active }: { size: { base: number; md: number }; bg: string; active: boolean }) {
  return (
    <Box
      position="absolute"
      top="50%"
      left="50%"
      boxSize={size}
      rounded="full"
      bg={bg}
      opacity={active ? 1 : 0}
      transform={`translate(-50%, -50%) scale(${active ? 1 : 0.4})`}
      transition="transform 0.15s ease-out, opacity 0.15s ease-out"
      _groupFocusVisible={{ opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }}
    />
  );
}

// A ring that pulses out from the open marker to the outer halo's size
function Pulse({ bg }: { bg: string }) {
  return (
    <Box
      position="absolute"
      top="50%"
      left="50%"
      // Half the final size, since `ping` scales up 2x
      boxSize={{ base: 5, md: 10 }}
      transform="translate(-50%, -50%)"
      pointerEvents="none"
    >
      <Box
        boxSize="full"
        rounded="full"
        bg={bg}
        animation="ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite"
        _motionReduce={{ animation: 'none', transform: 'scale(2)', opacity: 0.6 }}
      />
    </Box>
  );
}

// Memoised so hovering or swiping only re-renders the markers that change
const Marker = memo(function Marker({
  location,
  active,
  open,
  tooltip,
  onSelect,
  onHover,
}: {
  location: MapLocation;
  // Hovered or open; open markers pulse, hovered ones show a halo
  active: boolean;
  open: boolean;
  tooltip: boolean;
  onSelect: (location: MapLocation) => void;
  onHover: (slug: string | null) => void;
}) {
  // Faded until active, then solid
  const [dot, solid] = location.page ? ['brand.solid/70', 'brand.fg'] : ['gray.500/70', 'gray.500'];
  const halo = location.page ? 'brand.fg' : 'gray.500';
  return (
    <Tooltip.Root
      openDelay={0}
      closeDelay={0}
      closeOnClick={false}
      disabled={!tooltip}
      positioning={{ placement: 'top', gutter: 12 }}
    >
      <Tooltip.Trigger asChild>
        <Box
          asChild
          className="group"
          position="absolute"
          left={`${location.x}%`}
          top={`${location.y}%`}
          boxSize="0"
          cursor="pointer"
          zIndex={active ? 1 : undefined}
          _focusVisible={{ outline: 'none', zIndex: 1 }}
          onClick={() => onSelect(location)}
          // Touch has no hover; phones light up the marker of the card in view instead
          onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(location.slug)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
        >
          <button type="button" aria-label={location.name}>
            {open ? <Pulse bg={`${halo}/40`} /> : <Halo size={{ base: 6, md: 12 }} bg={`${halo}/25`} active={active} />}
            <Box
              position="absolute"
              top="50%"
              left="50%"
              transform={`translate(-50%, -50%) scale(${active ? 1.3 : 1})`}
              boxSize={{ base: 1.5, md: 2.5 }}
              rounded="full"
              bg={active ? solid : dot}
              transition="transform 0.15s ease-out, background 0.15s ease-out"
              _groupFocusVisible={{ bg: solid, transform: 'translate(-50%, -50%) scale(1.3)' }}
            />
            {/* Bigger target than the dot */}
            <Box position="absolute" top="50%" left="50%" transform="translate(-50%, -50%)" boxSize="6" />
          </button>
        </Box>
      </Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content>
            <Tooltip.Arrow>
              <Tooltip.ArrowTip />
            </Tooltip.Arrow>
            {location.name}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  );
});

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <Flex align="center" gap="2">
      <Box boxSize="2.5" rounded="full" bg={color} />
      {label}
    </Flex>
  );
}

function CountryAvatar({ location }: { location: MapLocation }) {
  return (
    <Avatar.Root size="xl" flexShrink={0} bg={location.image ? undefined : 'transparent'}>
      {/* Small enough for the corners of the flag to stay inside the circle */}
      <Avatar.Fallback {...(location.emoji && { fontSize: '2.25rem', lineHeight: '1' })}>
        {location.emoji}
      </Avatar.Fallback>
      {location.image && (
        <Avatar.Image src={`${splitImageUrl(location.image).url}?w=96&h=96&fit=crop&auto=format`} alt="" />
      )}
    </Avatar.Root>
  );
}

function VisitButton({ location, labels }: { location: MapLocation; labels: MapLabels }) {
  if (!location.page) return null;
  return (
    <Button asChild colorPalette="secondary" size="sm">
      <Link href={location.page.href}>{fill(labels.visit, { country: location.name })}</Link>
    </Button>
  );
}

// What a country's card (phones) and drawer (desktop) show below the title
function LocationDetails({ location, labels }: { location: MapLocation; labels: MapLabels }) {
  return (
    <Flex direction="column" gap="6">
      {location.page?.summary && <Text color="fg.muted">{location.page.summary}</Text>}
      {location.project && (
        <LinkBox asChild className="group" cursor="pointer">
          <Card.Root
            variant="subtle"
            css={{ '&:has(a:focus-visible)': { outline: '2px solid', outlineColor: 'colorPalette.focusRing' } }}
          >
            <Card.Body gap="2" p="5">
              <HStack
                gap="1.5"
                fontSize="xs"
                fontWeight="bold"
                textTransform="uppercase"
                color="fg.muted"
                fontFamily="heading"
                letterSpacing="-.045em"
              >
                {fill(labels.project, { country: location.name })}
                <Box
                  as="span"
                  display="inline-flex"
                  transition="transform 0.2s ease-out"
                  _groupHover={{ transform: 'translateX(4px)' }}
                  _motionReduce={{ transition: 'none' }}
                >
                  <LuArrowRight />
                </Box>
              </HStack>
              <LinkOverlay asChild fontSize="xl" color="fg" fontWeight="bold" _focusVisible={{ outline: 'none' }}>
                <Link href={location.project.href}>{location.project.title}</Link>
              </LinkOverlay>
              {location.project.summary && (
                <Text color="fg.muted" lineClamp="3">
                  {location.project.summary}
                </Text>
              )}
            </Card.Body>
          </Card.Root>
        </LinkBox>
      )}
    </Flex>
  );
}

// Desktop: hovering a marker names it, clicking it opens its details in a drawer over the map.
// Phones: a carousel of country cards below the map; the card in view lights up its marker.
export function LocationsMap({ locations, labels }: { locations: MapLocation[]; labels: MapLabels }) {
  const isDesktop = useBreakpointValue({ base: false, lg: true }) ?? false;
  const [hovered, setHovered] = useState<string | null>(null);
  // Desktop opens the first location (lowest order in Sanity) when the page loads
  const [selected, setSelected] = useState(() => locations[0]?.slug ?? null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [cardIndex, setCardIndex] = useState(0);
  // The drawer opened on page load mustn't take the focus; one opened from a marker should
  const focusDrawer = useRef(false);

  const selectedLocation = locations.find((location) => location.slug === selected);
  const isOpen = (slug: string) => (isDesktop ? drawerOpen && slug === selected : slug === locations[cardIndex]?.slug);
  const isActive = (slug: string) => isOpen(slug) || (isDesktop && slug === hovered);

  const select = useCallback(
    (location: MapLocation) => {
      if (isDesktop) {
        focusDrawer.current = true;
        setSelected(location.slug);
        setDrawerOpen(true);
      } else {
        document
          .getElementById(cardId(location.slug))
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      }
    },
    [isDesktop]
  );

  // Desktop drawer arrows: the previous or next country, wrapping around at the ends
  const step = (direction: 1 | -1) => {
    const index = locations.findIndex((location) => location.slug === selected);
    setSelected(locations[(index + direction + locations.length) % locations.length].slug);
  };

  // Built once, so a new active card doesn't re-render every card
  const cards = useMemo(
    () =>
      locations.map((location) => (
        <Card.Root
          key={location.slug}
          id={cardId(location.slug)}
          variant="outline"
          flex="0 0 auto"
          w="full"
          minW="0"
          scrollSnapAlign="start"
        >
          <Card.Body gap="5">
            <Flex align="center" justify="space-between" gap="4">
              <Card.Title asChild fontSize="2xl" fontWeight="bold" mt="2">
                <h3>{location.name}</h3>
              </Card.Title>
              <CountryAvatar location={location} />
            </Flex>
            <LocationDetails location={location} labels={labels} />
          </Card.Body>
          {location.page && (
            <Card.Footer justifyContent="flex-end">
              <VisitButton location={location} labels={labels} />
            </Card.Footer>
          )}
        </Card.Root>
      )),
    [locations, labels]
  );

  return (
    <>
      <Flex direction="column" gap="4" mt={{ base: 3, md: 6 }} position="relative" overflow="hidden">
        <Flex
          display={{ base: 'none', lg: 'flex' }}
          justify="flex-end"
          gap="6"
          wrap="wrap"
          fontSize="sm"
          color="fg.muted"
        >
          <LegendItem color="brand.fg" label={labels.legendOperations} />
          <LegendItem color="gray.500" label={labels.legendProjects} />
        </Flex>
        <Box
          role="group"
          aria-label={labels.map}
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
          {locations.map((location) => (
            <Marker
              key={location.slug}
              location={location}
              active={isActive(location.slug)}
              open={isOpen(location.slug)}
              tooltip={isDesktop}
              onSelect={select}
              onHover={setHovered}
            />
          ))}
        </Box>
        {/* Rendered in place so it slides out over the map rather than the whole screen */}
        <Drawer.Root
          open={isDesktop && drawerOpen && selectedLocation !== undefined}
          onOpenChange={(e) => setDrawerOpen(e.open)}
          placement="start"
          modal={false}
          closeOnInteractOutside={false}
          initialFocusEl={() => (focusDrawer.current ? null : false)}
        >
          <Drawer.Positioner
            position="absolute"
            inset="0"
            w="full"
            h="full"
            zIndex="1"
            pointerEvents="none"
            display={{ base: 'none', lg: 'flex' }}
          >
            <Drawer.Content
              pointerEvents="auto"
              maxW={{ lg: 'xs', xl: 'sm' }}
              // Leaves room for the arrows below
              h="calc(100% - 3.25rem)"
              maxH="none"
              rounded="l3"
              borderWidth="1px"
              textStyle="md"
            >
              {selectedLocation && (
                <>
                  <Drawer.Header>
                    <Flex align="center" justify="space-between" gap="3" w="full">
                      <Drawer.Title fontSize="2xl" fontWeight="bold" mt="2">
                        {selectedLocation.name}
                      </Drawer.Title>
                      <CountryAvatar location={selectedLocation} />
                    </Flex>
                  </Drawer.Header>
                  <Drawer.Body>
                    <LocationDetails location={selectedLocation} labels={labels} />
                  </Drawer.Body>
                  <Drawer.Footer pt="4" pb="6">
                    <Drawer.ActionTrigger asChild>
                      <Button variant="subtle" size="sm">
                        {labels.close}
                      </Button>
                    </Drawer.ActionTrigger>
                    <VisitButton location={selectedLocation} labels={labels} />
                  </Drawer.Footer>
                  <HStack position="absolute" top="100%" right="0" mt="3" gap="2">
                    <IconButton aria-label={labels.previous} rounded="full" onClick={() => step(-1)}>
                      <LuArrowLeft />
                    </IconButton>
                    <IconButton aria-label={labels.next} rounded="full" onClick={() => step(1)}>
                      <LuArrowRight />
                    </IconButton>
                  </HStack>
                </>
              )}
            </Drawer.Content>
          </Drawer.Positioner>
        </Drawer.Root>
      </Flex>
      <Box display={{ base: 'block', lg: 'none' }}>
        <CardCarousel labels={labels} onActiveIndexChange={setCardIndex}>
          {cards}
        </CardCarousel>
      </Box>
    </>
  );
}
