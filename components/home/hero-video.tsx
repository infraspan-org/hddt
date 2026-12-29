'use client';

import { Box, Image } from '@chakra-ui/react';
import MuxPlayer, { type MuxPlayerProps, type MuxPlayerRefAttributes } from '@mux/mux-player-react';
import { useEffect, useRef, useState } from 'react';

// Muted looping background, cropped to fill like the hero image. The player's own controls and hotkeys are off.
// On phones the crop is anchored to the bottom of the video; from md up it's centred. The wrapper sets the variable
// because inline styles can't use breakpoints, and the player inherits it.
export function HeroVideo({ playbackId }: { playbackId: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const player = useRef<MuxPlayerRefAttributes>(null);
  const [ready, setReady] = useState(false);
  // The player shows the same image as its own poster, so the browser only fetches it once
  const poster = `https://image.mux.com/${playbackId}/thumbnail.webp`;

  useEffect(() => {
    // The video may already be playing by the time this page hydrates
    const video = player.current;
    if (video && !video.paused && video.readyState >= 3) setReady(true);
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
      <MuxPlayer
        ref={player}
        playbackId={playbackId}
        poster={poster}
        onPlaying={() => setReady(true)}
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
      {/* Mux's still of the video, in greyscale, until the video plays. Server-rendered, so it's there from the first paint. */}
      <Image
        src={poster}
        alt=""
        position="absolute"
        inset="0"
        w="full"
        h="full"
        objectFit="cover"
        objectPosition={{ base: 'center bottom', md: 'center' }}
        filter="grayscale(1)"
        opacity={ready ? 0 : 1}
        transition="opacity 0.6s ease-in-out"
        _motionReduce={{ transition: 'none' }}
        pointerEvents="none"
      />
    </Box>
  );
}
