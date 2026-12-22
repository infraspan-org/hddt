import { Box, Flex, Skeleton } from '@chakra-ui/react';
import Image from 'next/image';

const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
const expanded = { flexBasis: 'md', h: { lg: '96' } };
const muted = { filter: 'saturate(0.6)' };

// Shown while the images load: three placeholders in the same row layout
export function AboutImagesSkeleton() {
  return (
    <Flex gap="4" justify="center" align="center" h={{ base: '60', lg: '96' }}>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} flexGrow={0} flexShrink={1} flexBasis="72" minW="0" h="60" />
      ))}
    </Flex>
  );
}

// Centred row: the active image widens (and on desktop grows taller) while the others give up space.
// Active means hovered on devices with a mouse, or tapped/focused on touch screens (and focused by keyboard anywhere).
// The row reserves the tallest height, so nothing below moves. Widths shrink on narrow screens.
export function AboutImages({ images }: { images: { url: string; alt: string }[] }) {
  return (
    <Flex
      gap="4"
      justify="center"
      align="center"
      h={{ base: '60', lg: '96' }}
      css={{
        '@media (hover: hover)': { '& > *:hover': expanded, '&:hover > *:not(:hover)': muted },
        '@media (hover: none)': { '& > *:focus': expanded, '&:has(> :focus) > *:not(:focus)': muted },
        '& > *:focus-visible': expanded,
        '&:has(> :focus-visible) > *:not(:focus-visible)': muted,
      }}
    >
      {images.map((image) => (
        <Box
          key={image.url}
          tabIndex={0}
          position="relative"
          flexGrow={0}
          flexShrink={1}
          flexBasis="72"
          minW="0"
          h="60"
          overflow="hidden"
          outline="none"
          _focusVisible={{ outline: '2px solid', outlineColor: 'colorPalette.focusRing', outlineOffset: '2px' }}
          transition={`flex-basis 0.6s ${ease}, height 0.6s ${ease}, filter 0.6s ${ease}`}
        >
          <Image src={image.url} alt={image.alt} fill sizes="448px" style={{ objectFit: 'cover' }} />
        </Box>
      ))}
    </Flex>
  );
}
