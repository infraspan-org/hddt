'use client';

import { Box, Carousel, CloseButton, Dialog, IconButton, Portal, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';

type Props = {
  images: { key: string; url: string; caption: string }[];
  labels: { gallery: string; previous: string; next: string; close: string };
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

export function NewsGallery({ images, labels }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  return (
    <>
      <Carousel.Root slideCount={images.length} position="relative" w="full" maxW="4xl" aria-label={labels.gallery}>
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
                    onClick={() => setLightbox(index)}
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
        {/* One dot per image */}
        <Carousel.IndicatorGroup justifyContent="center" mt="4">
          {images.map((image, index) => (
            <Carousel.Indicator
              key={image.key}
              index={index}
              bg="fg.muted/40"
              _current={{ bg: 'brand.fg' }}
              aria-label={`${index + 1} / ${images.length}`}
            />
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
            <Dialog.Content bg="blackAlpha.950" color="white" aria-label={labels.gallery}>
              <Dialog.CloseTrigger asChild top="3" insetEnd="3">
                <CloseButton aria-label={labels.close} variant="ghost" color="white" rounded="full" />
              </Dialog.CloseTrigger>
              <Carousel.Root
                slideCount={images.length}
                defaultPage={lightbox ?? 0}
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
                          <Text as="figcaption" mt="3" px="16" fontSize="md" textAlign="center">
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
