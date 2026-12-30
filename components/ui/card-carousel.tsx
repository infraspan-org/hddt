'use client';

import { Box, Flex, IconButton, Skeleton } from '@chakra-ui/react';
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
  onActiveIndexChange,
  autoplay,
}: {
  children: React.ReactNode;
  labels: { previous: string; next: string };
  arrowsMobileOnly?: boolean;
  // Hides the arrows from this breakpoint up, e.g. 'lg' when all three cards fit on screen
  hideArrowsFrom?: 'md' | 'lg';
  // Called with the index of the card at the start of the row whenever it changes
  onActiveIndexChange?: (index: number) => void;
  // Moves to the next card every this many milliseconds, looping back at the end.
  // Pauses while hovered, focused or off screen, stops once the visitor interacts, and never runs with reduced motion.
  autoplay?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  // Arrows loop round, so they only disable when every card already fits
  const [canScroll, setCanScroll] = useState(false);

  const onIndex = useRef(onActiveIndexChange);
  useEffect(() => {
    onIndex.current = onActiveIndexChange;
  });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanScroll(el.scrollWidth > el.clientWidth + 1);

    if (onIndex.current) {
      const items = Array.from(el.children) as HTMLElement[];
      const distances = items.map((item) => Math.abs(item.offsetLeft - el.scrollLeft));
      onIndex.current(distances.indexOf(Math.min(...distances)));
    }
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
    const atStart = el.scrollLeft <= 1;
    // Past either end, wrap round to the other
    const left =
      direction === 1
        ? atEnd
          ? 0
          : items.find((item) => item.offsetLeft > el.scrollLeft + 1)?.offsetLeft
        : atStart
          ? el.scrollWidth
          : [...items].reverse().find((item) => item.offsetLeft < el.scrollLeft - 1)?.offsetLeft;
    el.scrollTo({ left: left ?? 0, behavior: 'smooth' });
  }, []);

  const frame = useRef(0);
  const onScroll = useCallback(() => {
    // One state update per frame instead of one per scroll event
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(update);
  }, [update]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    const container = root.current;
    if (!autoplay || !el || !container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let hovered = false;
    let visible = false;
    const tick = () => {
      if (hovered || !visible || document.hidden || container.contains(document.activeElement)) return;
      move(1);
    };
    const timer = setInterval(tick, autoplay);
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    // Any real interaction (click, tap, swipe, wheel, keyboard) stops it for good
    const stop = () => clearInterval(timer);
    const listeners: [string, () => void][] = [
      ['pointerenter', () => (hovered = true)],
      ['pointerleave', () => (hovered = false)],
      ...['pointerdown', 'touchstart', 'wheel', 'keydown'].map((type): [string, () => void] => [type, stop]),
    ];
    listeners.forEach(([type, fn]) => container.addEventListener(type, fn, { passive: true }));
    return () => {
      clearInterval(timer);
      observer.disconnect();
      listeners.forEach(([type, fn]) => container.removeEventListener(type, fn));
    };
  }, [autoplay, move]);

  return (
    <Box ref={root} minW="0">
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
        <IconButton aria-label={labels.previous} rounded="full" disabled={!canScroll} onClick={() => move(-1)}>
          <LuArrowLeft />
        </IconButton>
        <IconButton aria-label={labels.next} rounded="full" disabled={!canScroll} onClick={() => move(1)}>
          <LuArrowRight />
        </IconButton>
      </Flex>
    </Box>
  );
}
