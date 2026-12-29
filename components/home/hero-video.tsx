'use client';

import { Box } from '@chakra-ui/react';
import MuxPlayer, { type MuxPlayerProps, type MuxPlayerRefAttributes } from '@mux/mux-player-react';
import { Flex, Image, Progress } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';

const FADE_MS = 600;
// Remove the screen anyway if the video never plays, e.g. a slow connection or blocked autoplay
const SAFETY_TIMEOUT_MS = 10000;

// Covers the page until the video plays. It's part of the server HTML, so it's up from the first paint.
function LoadingOverlay({ done }: { done: boolean }) {
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    if (!done) {
      const html = document.documentElement;
      const previous = html.style.overflow;
      html.style.overflow = 'hidden';
      return () => {
        html.style.overflow = previous;
      };
    }
    const timer = setTimeout(() => setRemoved(true), FADE_MS);
    return () => clearTimeout(timer);
  }, [done]);

  if (removed) return null;
  return (
    <Flex
      role="status"
      aria-live="polite"
      position="fixed"
      inset="0"
      zIndex="max"
      direction="column"
      align="center"
      justify="center"
      gap={12}
      px={6}
      bg={{ _light: 'white', _dark: 'black' }}
      color={{ _light: 'black', _dark: 'white' }}
      opacity={done ? 0 : 1}
      pointerEvents={done ? 'none' : 'auto'}
      transition={`opacity ${FADE_MS}ms ease-in-out`}
      _motionReduce={{ transition: 'none' }}
    >
      <Image
        src="/logo.png"
        alt="HDDT International"
        h="auto"
        maxH={{ base: 16, md: 20 }}
        w="auto"
        maxW="80vw"
        objectFit="contain"
      />
      <Progress.Root value={null} size="xs" colorPalette="brand" w="64" maxW="60vw" aria-label="Loading">
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
    </Flex>
  );
}

// Muted looping background, cropped to fill like the hero image. The player's own controls and hotkeys are off.
// On phones the crop is anchored to the bottom of the video; from md up it's centred. The wrapper sets the variable
// because inline styles can't use breakpoints, and the player inherits it.
export function HeroVideo({ playbackId }: { playbackId: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const player = useRef<MuxPlayerRefAttributes>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // The video may already be playing by the time this page hydrates
    if (player.current && !player.current.paused && player.current.readyState >= 3) setReady(true);
    const timer = setTimeout(() => setReady(true), SAFETY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  // Paused while the hero is off screen, including when Next.js keeps the home page alive (hidden) after you leave
  // it, so the player stops fetching video nobody sees. Mux bills every second of video it delivers.
  useEffect(() => {
    const el = wrapper.current;
    const video = player.current;
    if (!el || !video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play()?.catch(() => {});
      else video.pause();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <Box
      ref={wrapper}
      position="absolute"
      inset="0"
      css={{
        '--media-object-position': 'center bottom',
        '@media (min-width: 48em)': { '--media-object-position': 'center' },
      }}
    >
      <LoadingOverlay done={ready} />
      <MuxPlayer
        ref={player}
        playbackId={playbackId}
        onPlaying={() => setReady(true)}
        onError={() => setReady(true)}
        metadata={{ video_title: 'Home hero' }}
        autoPlay="muted"
        loop
        muted
        nohotkeys
        playsInline
        preload="auto"
        aria-hidden
        style={
          {
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            '--controls': 'none',
            '--media-object-fit': 'cover',
          } as MuxPlayerProps['style']
        }
      />
    </Box>
  );
}
