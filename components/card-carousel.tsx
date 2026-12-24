'use client';

import { Flex, IconButton, Skeleton } from '@chakra-ui/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { carouselItemProps } from './card-carousel-item';

const GAP = '4';
const AUTO_SCROLL_MS = 4000;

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
  autoScroll = false,
}: {
  children: React.ReactNode;
  labels: { previous: string; next: string };
  arrowsMobileOnly?: boolean;
  // Hides the arrows from this breakpoint up, e.g. 'lg' when all three cards fit on screen
  hideArrowsFrom?: 'md' | 'lg';
  autoScroll?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [interacted, setInteracted] = useState(false);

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
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    // Past the last card, going next wraps back to the first (only auto-scroll gets here, as the arrow is disabled)
    const target =
      direction === 1
        ? atEnd
          ? undefined
          : items.find((item) => item.offsetLeft > el.scrollLeft + 1)
        : [...items].reverse().find((item) => item.offsetLeft < el.scrollLeft - 1);
    el.scrollTo({ left: target?.offsetLeft ?? 0, behavior: 'smooth' });
  }, []);

  // Never for visitors who prefer reduced motion. Stops for good at the first arrow click or swipe.
  useEffect(() => {
    if (!autoScroll || interacted) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = setInterval(() => {
      if (!reducedMotion.matches) move(1);
    }, AUTO_SCROLL_MS);
    return () => clearInterval(timer);
  }, [autoScroll, interacted, move]);

  const onArrow = (direction: 1 | -1) => {
    setInteracted(true);
    move(direction);
  };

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
        onTouchStart={() => setInteracted(true)}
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
        <IconButton aria-label={labels.previous} rounded="full" disabled={!canPrev} onClick={() => onArrow(-1)}>
          <LuArrowLeft />
        </IconButton>
        <IconButton aria-label={labels.next} rounded="full" disabled={!canNext} onClick={() => onArrow(1)}>
          <LuArrowRight />
        </IconButton>
      </Flex>
    </>
  );
}
