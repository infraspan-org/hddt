'use client';

import { Box, Image } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';

// Same size and position as the logo on the loading screen (components/loading-screen.tsx): horizontally centred, with
// its middle 68px above the middle of the screen. Once it scrolls out of view the navbar logo fades in (globals.css).
export function HeroLogo({ navHeight }: { navHeight: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The fixed navbar covers the top of the screen, so the logo counts as gone once it slides under it
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.removeAttribute('data-away');
        else el.setAttribute('data-away', '');
      },
      { rootMargin: `-${navHeight * 16}px 0px 0px 0px` }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [navHeight]);

  return (
    <Box
      ref={ref}
      id="hero-logo"
      position="absolute"
      insetX="0"
      top={`calc(50svh - 68px - ${navHeight}rem)`}
      transform="translateY(-50%)"
      display="flex"
      justifyContent="center"
      pointerEvents="none"
    >
      <Image
        src="/logo.png"
        alt="HDDT International"
        h="auto"
        maxH={{ base: 16, md: 20 }}
        w="auto"
        maxW="80vw"
        objectFit="contain"
        fetchPriority="high"
      />
    </Box>
  );
}
