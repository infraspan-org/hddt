'use client';

import { Box, Flex, Skeleton, SkeletonText, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { useEffect, useRef } from 'react';

export type AboutStoryItem = { key: string; title: string; image?: string | null; content: React.ReactNode };

// Scroll distance, after the image has pinned, during which only the image is visible
const TRACK_HEIGHT = '260dvh';
// Part of that pinned distance (0 to 1) over which the title fades out
const FADE_START = 0.15;
const FADE_END = 0.4;

// Shown while the story loads: two items, each an image with its title and a few lines of text
export function AboutStorySkeleton() {
  return (
    <Flex direction="column" gap={{ base: 10, md: 16 }}>
      {[0, 1].map((i) => (
        <Flex key={i} direction="column" gap="8">
          <Skeleton h={{ base: '80dvh', md: '70dvh' }} borderRadius={{ base: '0', md: 'l3' }} />
          <SkeletonText noOfLines={4} maxW="3xl" mx="auto" w="full" />
        </Flex>
      ))}
    </Flex>
  );
}

// The image pins to the screen while its title sits in the middle, the title fades away as you scroll on,
// and finally the image scrolls off together with the text that follows it.
function StoryItem({ item, index }: { item: AboutStoryItem; index: number }) {
  const track = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const pinnedDistance = height - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -top / pinnedDistance));
      const fade = Math.min(1, Math.max(0, (progress - FADE_START) / (FADE_END - FADE_START)));
      if (title.current) {
        title.current.style.opacity = String(1 - fade);
        title.current.style.transform = `translateY(${-fade * 48}px)`;
      }
      if (veil.current) veil.current.style.opacity = String(1 - fade);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Only listen while the item is near the screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.removeEventListener('scroll', onScroll);
        if (entry.isIntersecting) {
          window.addEventListener('scroll', onScroll, { passive: true });
          update();
        }
      },
      { rootMargin: '50% 0px' }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const heading = (
    <Flex direction="column" align="center" gap="3" textAlign="center" px="6">
      <Text fontSize={{ base: 'sm', md: 'lg' }} fontWeight="bold">
        {index + 1}
      </Text>
      <Box as="h3" fontSize={{ base: '4xl', md: '6xl' }} fontWeight="bold" lineHeight="short" maxW="16ch">
        {item.title}
      </Box>
    </Flex>
  );

  return (
    <Box as="article">
      {item.image ? (
        <Box ref={track} h={TRACK_HEIGHT} position="relative">
          <Flex position="sticky" top="0" h="100dvh" align="center" justify="center">
            {/* Edge to edge on phones; inside the page margins from tablets up */}
            <Box
              position="relative"
              overflow="hidden"
              h={{ base: '100dvh', md: '80dvh' }}
              w={{ base: '100vw', md: 'full' }}
              borderRadius={{ base: '0', md: 'l3' }}
            >
              <Image src={item.image} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
              <Box ref={veil} position="absolute" inset="0" bg="blackAlpha.600" />
              <Flex ref={title} position="absolute" inset="0" align="center" justify="center" color="white">
                {heading}
              </Flex>
            </Box>
          </Flex>
        </Box>
      ) : (
        <Flex justify="center" py={{ base: 10, md: 16 }} pb="0">
          {heading}
        </Flex>
      )}
      <Box maxW="3xl" mx="auto" py={{ base: 10, md: 16 }} fontSize={{ base: 'xl', md: '2xl' }} lineHeight="tall">
        {item.content}
      </Box>
    </Box>
  );
}

export function AboutStory({ items }: { items: AboutStoryItem[] }) {
  if (items.length === 0) return null;
  return (
    <Box>
      {items.map((item, index) => (
        <StoryItem key={item.key} item={item} index={index} />
      ))}
    </Box>
  );
}
