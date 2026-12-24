'use client';

import { Box, Flex } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';

const GAP = '4';

// A row of cards that drifts sideways by itself and keeps going. It pauses while hovered with a mouse, while a finger
// has tapped it (until the next tap elsewhere), and while it has keyboard focus. It doesn't move at all for visitors
// who prefer reduced motion.
export function AutoMarquee({
  children,
  label,
  speed = 40,
}: {
  children: React.ReactNode;
  label: string;
  // Pixels per second
  speed?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const holds = useRef({ hover: false, touch: false, focus: false });

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last = performance.now();
    let position = el.scrollLeft;
    let wasPaused = false;
    const tick = (now: number) => {
      const elapsed = now - last;
      last = now;
      const { hover, touch, focus } = holds.current;
      if (hover || touch || focus) {
        wasPaused = true;
      } else if (copy.current) {
        // Carry on from wherever the visitor scrolled to
        if (wasPaused) position = el.scrollLeft;
        wasPaused = false;
        // The second copy starts exactly one loop length from the first
        const loop = copy.current.offsetLeft;
        position += (speed * elapsed) / 1000;
        if (position >= loop) position -= loop;
        el.scrollLeft = position;
      }
      frame = requestAnimationFrame(tick);
    };
    const releaseTouch = (e: PointerEvent) => {
      if (!el.contains(e.target as Node)) holds.current.touch = false;
    };
    document.addEventListener('pointerdown', releaseTouch);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', releaseTouch);
    };
  }, [speed]);

  return (
    <Flex
      ref={track}
      role="region"
      aria-label={label}
      position="relative"
      gap={GAP}
      overflowX="auto"
      overflowY="hidden"
      overscrollBehaviorX="contain"
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') holds.current.touch = true;
      }}
      onFocus={() => {
        holds.current.focus = true;
      }}
      onBlur={() => {
        holds.current.focus = false;
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') holds.current.hover = true;
      }}
      onPointerLeave={() => {
        holds.current.hover = false;
      }}
      css={{
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <Flex gap={GAP} flexShrink={0}>
        {children}
      </Flex>
      {/* Repeat of the cards so the loop has no gap. Hidden from assistive tech and the tab order. */}
      <Box ref={copy} as="div" display="flex" gap={GAP} flexShrink={0} aria-hidden inert>
        {children}
      </Box>
    </Flex>
  );
}
