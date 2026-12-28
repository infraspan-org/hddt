'use client';

import MuxPlayer, { type MuxPlayerProps } from '@mux/mux-player-react';

// Muted looping background, cropped to fill like the hero image. The player's own controls and hotkeys are off.
export function HeroVideo({ playbackId, blurDataURL }: { playbackId: string; blurDataURL?: string }) {
  return (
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
          '--media-object-position': 'center',
        } as MuxPlayerProps['style']
      }
    />
  );
}
