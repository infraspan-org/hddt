import { Box, Flex, Spinner } from '@chakra-ui/react';

import { carouselItemProps } from './card-carousel-item';

// Centered spinner shown while content loads. The invisible children reserve the same space as the loaded
// content, so nothing shifts when it arrives. `sticky` keeps the spinner in the middle of the screen instead, for
// placeholders taller than the screen (e.g. a grid stacked into one column on phones).
export function LoadingSpinner({
  children,
  minH = '48',
  sticky = false,
}: {
  children?: React.ReactNode;
  minH?: string;
  sticky?: boolean;
}) {
  return (
    <Box position="relative" w="full" minH={children ? undefined : minH}>
      {children && (
        <Box visibility="hidden" aria-hidden>
          {children}
        </Box>
      )}
      <Flex position="absolute" inset="0" justify="center" align={sticky ? 'start' : 'center'}>
        <Spinner
          size="lg"
          color="secondary.fg"
          {...(sticky && { position: 'sticky', top: 'calc(50vh - var(--spinner-size) / 2)', mt: '12' })}
        />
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
