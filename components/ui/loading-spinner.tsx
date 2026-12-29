import { Box, Flex, Spinner } from '@chakra-ui/react';

import { carouselItemProps } from './card-carousel-item';

// Centered spinner shown while content loads. The invisible children reserve the same space as the loaded
// content, so nothing shifts when it arrives.
export function LoadingSpinner({ children, minH = '48' }: { children?: React.ReactNode; minH?: string }) {
  return (
    <Box position="relative" w="full" minH={children ? undefined : minH}>
      {children && (
        <Box visibility="hidden" aria-hidden>
          {children}
        </Box>
      )}
      <Flex position="absolute" inset="0" justify="center" align="center">
        <Spinner size="lg" color="secondary.fg" />
      </Flex>
    </Box>
  );
}

// Space of one carousel card (image ratio plus a fixed-height body) and the arrows row below it
export function CarouselPlaceholder({ aspectRatio, bodyH }: { aspectRatio?: string; bodyH?: object | string }) {
  return (
    <>
      <Flex>
        <Box {...carouselItemProps}>
          {aspectRatio && <Box aspectRatio={aspectRatio} />}
          {bodyH && <Box h={bodyH} />}
        </Box>
      </Flex>
      <Box mt="6" h="10" />
    </>
  );
}
