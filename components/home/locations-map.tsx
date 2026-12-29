'use client';

import {
  Box,
  type BoxProps,
  Card,
  CloseButton,
  Dialog,
  Flex,
  Link as ChakraLink,
  Portal,
  Text,
  Stack,
} from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { LuLink } from 'react-icons/lu';
import { AutoMarquee } from '@/components/ui/auto-marquee';
import { fill } from '@/lib/template';

// Marker positions are percentages of the 900 x 374 /world-map.svg
const MAP = { width: 900, height: 374 };

export type MapLocation = {
  slug: string;
  name: string;
  x: number;
  y: number;
  // Where the name sits, as % of the map width / height away from the marker
  labelDx: number;
  labelDy: number;
  image: string | null;
  // Present when HDDT operates in the country
  page?: { href: string; summary: string | null };
  project?: { title: string; summary: string | null; href: string; allHref: string | null };
};

export type MapLabels = {
  map: string;
  visit: string;
  project: string;
  projectLink: string;
  allProjects: string;
  legendOperations: string;
  legendProjects: string;
  close: string;
};

// Concentric circles of a map marker, centred on the marker's position
function Layer({
  size,
  bg,
  grow,
  active,
}: {
  size: BoxProps['boxSize'];
  bg: string;
  grow?: boolean;
  active?: boolean;
}) {
  return (
    <Box
      position="absolute"
      top="50%"
      left="50%"
      transform={grow && active ? 'translate(-50%, -50%) scale(1.25)' : 'translate(-50%, -50%)'}
      boxSize={size}
      rounded="full"
      bg={bg}
      transition="transform 0.2s"
      {...(grow
        ? { _groupFocusVisible: { transform: 'translate(-50%, -50%) scale(1.25)' } }
        : { _groupFocusVisible: { outline: 'md', outlineColor: 'focus', outlineOffset: '1' } })}
    />
  );
}

function DialogLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <ChakraLink asChild fontWeight="bold" color="secondary.fg" alignSelf="flex-start">
      <Link href={href} onClick={onClick}>
        <LuLink />
        {children}
      </Link>
    </ChakraLink>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <Flex align="center" gap="2">
      <Box boxSize="2.5" rounded="full" bg={color} />
      {label}
    </Flex>
  );
}

export function LocationsMap({ locations, labels }: { locations: MapLocation[]; labels: MapLabels }) {
  const [selected, setSelected] = useState<MapLocation | null>(null);
  // Leaving the page closes the dialog first, while the page is still on screen. Next.js keeps the home page alive
  // (hidden) after you leave it; closing it only once hidden would leave the page scroll-locked when you come back.
  const close = () => setSelected(null);
  useEffect(() => {
    // Committed straight away, before the router hides the page. Capture runs ahead of the router's own listener.
    // Back/forward: the Navigation API's navigate event fires before the router hides the page; popstate is too late
    const onNavigate = (event: Event) => {
      if ((event as Event & { navigationType?: string }).navigationType === 'traverse') flushSync(close);
    };
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    nav?.addEventListener('navigate', onNavigate);
    return () => nav?.removeEventListener('navigate', onNavigate);
  }, []);
  // The marker, line and name of a country light up together when any of them is hovered
  const [active, setActive] = useState<string | null>(null);
  const hover = (slug: string) => ({
    onPointerEnter: () => setActive(slug),
    onPointerLeave: () => setActive(null),
  });
  // Texts can contain {country}
  const withCountry = (text: string) => fill(text, { country: selected?.name ?? '' });

  return (
    <>
      <Flex gap={{ base: 3, md: 6 }} wrap="wrap" fontSize="sm" color="fg.muted">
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
        <Box asChild position="absolute" inset="0" boxSize="full" pointerEvents="none" color="fg.muted">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {locations.map((location) => {
              const { slug, x, y, labelDx, labelDy } = location;
              return Math.abs(labelDx) > 3 || Math.abs(labelDy) > 8 ? (
                <g key={slug} onClick={() => setSelected(location)} {...hover(slug)}>
                  <line
                    x1={x}
                    y1={y}
                    x2={x + labelDx}
                    y2={y + labelDy}
                    stroke={active === slug ? 'var(--chakra-colors-accent-fg)' : 'currentColor'}
                    strokeWidth={active === slug ? 1.5 : 1}
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={x}
                    y1={y}
                    x2={x + labelDx}
                    y2={y + labelDy}
                    stroke="transparent"
                    strokeWidth="12"
                    vectorEffect="non-scaling-stroke"
                    style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                  />
                </g>
              ) : null;
            })}
          </svg>
        </Box>
        {locations.map((location) => {
          const { slug, name, x, y, page } = location;
          const operating = page !== undefined;
          return (
            <Box
              asChild
              key={slug}
              className="group"
              onClick={() => setSelected(location)}
              position="absolute"
              left={`${x}%`}
              top={`${y}%`}
              boxSize="0"
              cursor="pointer"
              _focusVisible={{ outline: 'none' }}
              zIndex={active === slug ? 1 : undefined}
              _focusWithin={{ zIndex: 1 }}
              {...hover(slug)}
            >
              <button type="button" aria-haspopup="dialog" aria-label={name}>
                <Layer
                  size={{ base: 5, md: 11 }}
                  bg={operating ? 'brand.fg/15' : 'gray.500/20'}
                  grow
                  active={active === slug}
                />
                {operating && <Layer size={{ base: 3.5, md: 7 }} bg="brand.fg/25" grow active={active === slug} />}
                <Layer size={{ base: 1.5, md: 2.5 }} bg={operating ? 'brand.fg' : 'gray.500'} />
              </button>
            </Box>
          );
        })}
        {/* Names sit apart from the markers, joined by a line */}
        {locations.map((location) => {
          const { slug, name, x, y, labelDx, labelDy } = location;
          // Names well above or below their marker are centred on the end of the line, the rest sit beside it
          const side = Math.abs(labelDx) > 3 && Math.abs(labelDy) <= 15;
          return (
            <Box
              key={slug}
              aria-hidden
              onClick={() => setSelected(location)}
              {...hover(slug)}
              position="absolute"
              left={`${x + labelDx}%`}
              top={`${y + labelDy}%`}
              display="block"
              transform={`translate(${side ? (labelDx > 0 ? '0.25rem' : 'calc(-100% - 0.25rem)') : '-50%'}, ${
                side ? '-50%' : labelDy > 0 ? '0' : '-100%'
              })`}
              fontSize={{ base: '2xs', md: 'sm' }}
              fontWeight="bold"
              color={active === slug ? 'accent.fg' : undefined}
              transition="color 0.2s"
              whiteSpace="nowrap"
              cursor="pointer"
              textShadow="0 0 3px {colors.bg}, 0 0 3px {colors.bg}, 0 0 3px {colors.bg}"
            >
              {name}
            </Box>
          );
        })}
      </Box>
      <AutoMarquee label={labels.map}>
        {locations.map((location) => (
          <Card.Root
            asChild
            key={location.slug}
            variant="subtle"
            cursor="pointer"
            textAlign="start"
            flexShrink={0}
            w={{ base: '64', md: '72' }}
          >
            <button type="button" aria-haspopup="dialog" onClick={() => setSelected(location)}>
              <Flex align="center" gap="4" p="4" w="full">
                <Box position="relative" boxSize="16" flexShrink={0} rounded="md" overflow="hidden">
                  {location.image && (
                    <Image src={location.image} alt="" fill sizes="64px" style={{ objectFit: 'contain' }} />
                  )}
                </Box>
                <Card.Title fontSize={{ base: 'lg', xl: 'xl' }} fontWeight="bold">
                  {location.name}
                </Card.Title>
              </Flex>
            </button>
          </Card.Root>
        ))}
      </AutoMarquee>
      <Dialog.Root
        open={selected !== null}
        onOpenChange={(e) => !e.open && setSelected(null)}
        placement="center"
        motionPreset="slide-in-bottom"
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content mx="4">
              {selected && (
                <>
                  <Dialog.Header>
                    <Dialog.Title fontSize="2xl">{selected.name}</Dialog.Title>
                  </Dialog.Header>
                  <Dialog.Body>
                    <Flex direction="column" gap="6">
                      {selected.page && (
                        <Flex direction="column" gap="3">
                          {selected.page.summary && <Text color="fg.muted">{selected.page.summary}</Text>}
                          <Box mt="3">
                            <DialogLink href={selected.page.href} onClick={close}>
                              {withCountry(labels.visit)}
                            </DialogLink>
                          </Box>
                        </Flex>
                      )}
                      {selected.project && (
                        <Flex direction="column" gap="2">
                          <Text
                            fontSize="xs"
                            fontWeight="bold"
                            textTransform="uppercase"
                            color="fg.muted"
                            fontFamily="heading"
                            letterSpacing="-.045em"
                          >
                            {withCountry(labels.project)}
                          </Text>
                          <Text fontSize="xl" color="fg" fontWeight="bold">
                            {selected.project.title}
                          </Text>
                          {selected.project.summary && (
                            <Text color="fg.muted" lineClamp="3">
                              {selected.project.summary}
                            </Text>
                          )}
                          <Stack mt="5" gap="5">
                            <DialogLink href={selected.project.href} onClick={close}>
                              {withCountry(labels.projectLink)}
                            </DialogLink>
                            {selected.project.allHref && (
                              <DialogLink href={selected.project.allHref} onClick={close}>
                                {withCountry(labels.allProjects)}
                              </DialogLink>
                            )}
                          </Stack>
                        </Flex>
                      )}
                    </Flex>
                  </Dialog.Body>
                  <Dialog.CloseTrigger asChild>
                    <CloseButton size="sm" borderRadius="full" aria-label={labels.close} />
                  </Dialog.CloseTrigger>
                </>
              )}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
