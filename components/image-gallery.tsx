'use client';

import { Box, Carousel, CloseButton, Dialog, IconButton, Portal, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';

type Props = {
  images: { key: string; url: string; caption: string }[];
  labels: { gallery: string; previous: string; next: string; close: string };
  // Small preview images instead of dots under the carousel
  thumbnails?: boolean;
  // Slides on its own and loops, but not while the full screen viewer is open
  autoplay?: boolean;
};

function ArrowButton({ label, side, children }: { label: string; side: 'prev' | 'next'; children: React.ReactNode }) {
  const Trigger = side === 'prev' ? Carousel.PrevTrigger : Carousel.NextTrigger;
  return (
    <Trigger asChild pointerEvents="auto">
      <IconButton aria-label={label} variant="solid" colorPalette="gray" rounded="full" size="sm">
        {children}
      </IconButton>
    </Trigger>
  );
}

export function ImageGallery({ images, labels, thumbnails = false, autoplay = false }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [page, setPage] = useState(0);

  return (
    <>
      <Carousel.Root
        slideCount={images.length}
        position="relative"
        w="full"
        maxW="4xl"
        aria-label={labels.gallery}
        loop={autoplay}
        autoplay={autoplay && lightbox === null}
      >
        <Carousel.ItemGroup>
          {images.map((image, index) => (
            <Carousel.Item key={image.key} index={index} asChild>
              <figure>
                <Box
                  asChild
                  position="relative"
                  display="block"
                  w="full"
                  aspectRatio="wide"
                  bg="bg.muted"
                  overflow="hidden"
                  rounded="md"
                  cursor="zoom-in"
                >
                  <button
                    type="button"
                    aria-label={image.caption || `${index + 1} / ${images.length}`}
                    onClick={() => {
                      setPage(index);
                      setLightbox(index);
                    }}
                  >
                    <Image
                      src={image.url}
                      alt={image.caption}
                      fill
                      sizes="(min-width: 56em) 896px, 100vw"
                      style={{ objectFit: 'contain' }}
                    />
                  </button>
                </Box>
                {image.caption && (
                  <Text as="figcaption" mt="3" fontSize="sm" color="fg.muted" textAlign="center">
                    {image.caption}
                  </Text>
                )}
              </figure>
            </Carousel.Item>
          ))}
        </Carousel.ItemGroup>
        {/* Same size as the image, so the arrows sit at its vertical centre whatever the caption length */}
        <Carousel.Control
          position="absolute"
          insetX="0"
          top="0"
          aspectRatio="wide"
          justifyContent="space-between"
          alignItems="center"
          px={{ base: 2, md: 4 }}
          pointerEvents="none"
        >
          <ArrowButton label={labels.previous} side="prev">
            <LuArrowLeft />
          </ArrowButton>
          <ArrowButton label={labels.next} side="next">
            <LuArrowRight />
          </ArrowButton>
        </Carousel.Control>
        {/* One dot, or one thumbnail, per image */}
        <Carousel.IndicatorGroup justifyContent="center" mt="4" gap={thumbnails ? '2' : undefined} flexWrap="wrap">
          {images.map((image, index) => (
            <Carousel.Indicator
              key={image.key}
              index={index}
              aria-label={`${index + 1} / ${images.length}`}
              {...(thumbnails
                ? {
                    position: 'relative',
                    overflow: 'hidden',
                    w: { base: '14', md: '20' },
                    aspectRatio: 'wide',
                    rounded: 'md',
                    bg: 'bg.muted',
                    opacity: 0.6,
                    outlineOffset: '2px',
                    _current: { opacity: 1, outline: '2px solid', outlineColor: 'brand.fg' },
                  }
                : { bg: 'fg.muted/40', _current: { bg: 'brand.fg' } })}
            >
              {thumbnails && <Image src={image.url} alt="" fill sizes="80px" style={{ objectFit: 'cover' }} />}
            </Carousel.Indicator>
          ))}
        </Carousel.IndicatorGroup>
      </Carousel.Root>
      <Dialog.Root
        open={lightbox !== null}
        onOpenChange={(e) => !e.open && setLightbox(null)}
        size="full"
        lazyMount
        unmountOnExit
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content
              bg="blackAlpha.950"
              color="white"
              aria-label={labels.gallery}
              w="100vw"
              maxW="100vw"
              h="100dvh"
              minH="100dvh"
              m="0"
              rounded="none"
              overflow="hidden"
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'ArrowLeft') setPage((p) => Math.max(0, p - 1));
                else if (e.key === 'ArrowRight') setPage((p) => Math.min(images.length - 1, p + 1));
                else return;
                e.preventDefault();
              }}
            >
              <Dialog.CloseTrigger asChild top="3" insetEnd="3" zIndex="docked" pointerEvents="auto">
                <CloseButton aria-label={labels.close} variant="solid" colorPalette="gray" rounded="full" />
              </Dialog.CloseTrigger>
              <Carousel.Root
                slideCount={images.length}
                page={page}
                onPageChange={(e) => setPage(e.page)}
                position="relative"
                w="full"
                h="full"
                display="flex"
                flexDirection="column"
                pt="14"
                pb="4"
              >
                <Carousel.ItemGroup flex="1" minH="0">
                  {images.map((image, index) => (
                    <Carousel.Item key={image.key} index={index} asChild>
                      <figure style={{ display: 'flex', flexDirection: 'column', height: '100%', margin: 0 }}>
                        <Box position="relative" flex="1" minH="0">
                          <Image
                            src={image.url}
                            alt={image.caption}
                            fill
                            sizes="100vw"
                            style={{ objectFit: 'contain' }}
                          />
                        </Box>
                        {image.caption && (
                          <Text
                            as="figcaption"
                            mt="3"
                            px={{ base: 4, md: 16 }}
                            maxH="20dvh"
                            overflowY="auto"
                            flexShrink={0}
                            fontSize="md"
                            textAlign="center"
                          >
                            {image.caption}
                          </Text>
                        )}
                      </figure>
                    </Carousel.Item>
                  ))}
                </Carousel.ItemGroup>
                <Carousel.Control
                  position="absolute"
                  insetX="0"
                  top="14"
                  bottom="4"
                  justifyContent="space-between"
                  alignItems="center"
                  px={{ base: 2, md: 6 }}
                  pointerEvents="none"
                >
                  <ArrowButton label={labels.previous} side="prev">
                    <LuArrowLeft />
                  </ArrowButton>
                  <ArrowButton label={labels.next} side="next">
                    <LuArrowRight />
                  </ArrowButton>
                </Carousel.Control>
              </Carousel.Root>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
