'use client';

import { Flex, IconButton, Skeleton } from '@chakra-ui/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { carouselItemProps } from './card-carousel-item';

const GAP = '4';

// Card-shaped placeholders shown while the cards load
export function CardCarouselSkeleton({ height = '96' }: { height?: string }) {
  return (
    <Flex gap={GAP} overflow="hidden">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} {...carouselItemProps} h={height} borderRadius="l3" />
      ))}
    </Flex>
  );
}

// Horizontal scroll-snap row of cards with previous/next arrows below (right on phones, centered otherwise).
// Each child must spread `carouselItemProps`.
export function CardCarousel({
  children,
  labels,
  arrowsMobileOnly = false,
  hideArrowsFrom,
}: {
  children: React.ReactNode;
  labels: { previous: string; next: string };
  arrowsMobileOnly?: boolean;
  // Hides the arrows from this breakpoint up, e.g. 'lg' when all three cards fit on screen
  hideArrowsFrom?: 'md' | 'lg';
}) {
  const track = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 1);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update]);

  const move = useCallback((direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const target =
      direction === 1
        ? items.find((item) => item.offsetLeft > el.scrollLeft + 1)
        : [...items].reverse().find((item) => item.offsetLeft < el.scrollLeft - 1);
    el.scrollTo({ left: target?.offsetLeft ?? 0, behavior: 'smooth' });
  }, []);

  const frame = useRef(0);
  const onScroll = useCallback(() => {
    // One state update per frame instead of one per scroll event
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(update);
  }, [update]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <>
      <Flex
        ref={track}
        onScroll={onScroll}
        position="relative"
        gap={GAP}
        overflowX="auto"
        overflowY="hidden"
        overscrollBehaviorX="contain"
        scrollSnapType="x mandatory"
        css={{
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {children}
      </Flex>
      <Flex
        mt="6"
        gap="2"
        justify={{ base: 'flex-end', md: 'center' }}
        display={
          hideArrowsFrom
            ? { base: 'flex', [hideArrowsFrom]: 'none' }
            : arrowsMobileOnly
              ? { base: 'flex', md: 'none' }
              : 'flex'
        }
      >
        <IconButton aria-label={labels.previous} rounded="full" disabled={!canPrev} onClick={() => move(-1)}>
          <LuArrowLeft />
        </IconButton>
        <IconButton aria-label={labels.next} rounded="full" disabled={!canNext} onClick={() => move(1)}>
          <LuArrowRight />
        </IconButton>
      </Flex>
    </>
  );
}
