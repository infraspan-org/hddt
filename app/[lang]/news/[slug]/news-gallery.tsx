'use client';

import { Box, Carousel, IconButton, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';

type Props = {
  images: { key: string; url: string; caption: string }[];
  labels: { gallery: string; previous: string; next: string };
};

export function NewsGallery({ images, labels }: Props) {
  return (
    <Carousel.Root slideCount={images.length} position="relative" w="full" maxW="4xl" aria-label={labels.gallery}>
      <Carousel.ItemGroup>
        {images.map((image, index) => (
          <Carousel.Item key={image.key} index={index} asChild>
            <figure>
              <Box position="relative" aspectRatio="wide" bg="bg.muted" overflow="hidden" rounded="md">
                <Image
                  src={image.url}
                  alt={image.caption}
                  fill
                  sizes="(min-width: 56em) 896px, 100vw"
                  style={{ objectFit: 'contain' }}
                />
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
        <Carousel.PrevTrigger asChild pointerEvents="auto">
          <IconButton aria-label={labels.previous} variant="solid" colorPalette="gray" rounded="full" size="sm">
            <LuArrowLeft />
          </IconButton>
        </Carousel.PrevTrigger>
        <Carousel.NextTrigger asChild pointerEvents="auto">
          <IconButton aria-label={labels.next} variant="solid" colorPalette="gray" rounded="full" size="sm">
            <LuArrowRight />
          </IconButton>
        </Carousel.NextTrigger>
      </Carousel.Control>
      {/* One dot per image */}
      <Carousel.IndicatorGroup justifyContent="center" mt="4">
        {images.map((image, index) => (
          <Carousel.Indicator key={image.key} index={index} />
        ))}
      </Carousel.IndicatorGroup>
    </Carousel.Root>
  );
}
