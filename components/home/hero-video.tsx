'use client';

import { Box } from '@chakra-ui/react';
import MuxPlayer, { type MuxPlayerProps } from '@mux/mux-player-react';

// Muted looping background, cropped to fill like the hero image. The player's own controls and hotkeys are off.
// On phones the crop is anchored to the bottom of the video; from md up it's centred. The wrapper sets the variable
// because inline styles can't use breakpoints, and the player inherits it.
export function HeroVideo({ playbackId, blurDataURL }: { playbackId: string; blurDataURL?: string }) {
  return (
    <Box
      position="absolute"
      inset="0"
      css={{
        '--media-object-position': 'center bottom',
        '@media (min-width: 48em)': { '--media-object-position': 'center' },
      }}
    >
      <MuxPlayer
        playbackId={playbackId}
        placeholder={blurDataURL}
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
