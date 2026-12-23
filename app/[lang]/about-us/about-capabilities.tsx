'use client';

import { Box, Card, Collapsible, Flex, Skeleton, Text } from '@chakra-ui/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export type AboutCapability = { title: string; image?: string | null; content: React.ReactNode };

// Shown while the capabilities load: three card-sized placeholders
export function AboutCapabilitiesSkeleton() {
  return (
    <Flex direction="column" gap="4">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} minH={{ base: '24', md: '32' }} borderRadius="l3" />
      ))}
    </Flex>
  );
}

const hashIndex = () => {
  const match = /^#capability-(\d+)$/.exec(window.location.hash);
  return match ? Number(match[1]) - 1 : null;
};

// Runs `callback` once no section of the page is still showing its loading skeleton, so content
// streaming in above can't push the scroll target away afterwards. Gives up waiting after a while.
function whenPageLoaded(callback: () => void) {
  const loaded = () => !document.querySelector('main .chakra-skeleton');
  let frame = 0;
  let finished = false;
  const observer = new MutationObserver(() => {
    if (loaded()) finish();
  });
  const timeout = setTimeout(() => finish(), 10000);
  function finish() {
    if (finished) return;
    finished = true;
    observer.disconnect();
    clearTimeout(timeout);
    frame = requestAnimationFrame(callback);
  }
  if (loaded()) finish();
  else observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    finished = true;
    observer.disconnect();
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
  };
}

// Only one capability is open at a time, the first by default.
// Links to #capability-N (from the home page) open and scroll to that one instead.
export function AboutCapabilities({ capabilities }: { capabilities: AboutCapability[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    let cancelScroll = () => {};
    const openFromHash = () => {
      const index = hashIndex();
      if (index === null || index < 0 || index >= capabilities.length) return;
      setOpenIndex(index);
      // The section streams in after the page shows, so the browser's own jump to the hash missed it.
      // The page starts at the top and scrolls down once everything above has loaded.
      cancelScroll();
      cancelScroll = whenPageLoaded(() =>
        document.getElementById(`capability-${index + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => {
      cancelScroll();
      window.removeEventListener('hashchange', openFromHash);
    };
  }, [capabilities.length]);

  return (
    <Flex direction="column" gap="4">
      {capabilities.map((capability, index) => (
        // The anchor id is on a wrapper because Collapsible.Root replaces its own id
        <Box key={index} id={`capability-${index + 1}`} scrollMarginTop="24">
          <Collapsible.Root open={openIndex === index} onOpenChange={({ open }) => setOpenIndex(open ? index : null)}>
            <Card.Root
              variant="subtle"
              flexDirection="row"
              overflow="hidden"
              position="relative"
              _hover={{ bg: 'bg.emphasized' }}
              transition="background 0.2s"
            >
              <Box flexShrink={0} w={{ base: '24', sm: '36', md: '48' }} p="3">
                <Box position="relative" h="full" bg="bg.emphasized">
                  {capability.image && (
                    <Image src={capability.image} alt="" fill sizes="168px" style={{ objectFit: 'cover' }} />
                  )}
                </Box>
              </Box>
              <Card.Body gap="1.5" ps="4" minH={{ base: '24', md: '32' }} justifyContent="center">
                <Text fontSize="xs" fontWeight="bold">
                  {index + 1}
                </Text>
                <Card.Title asChild fontSize={{ base: 'xl', lg: '2xl', xl: '3xl' }} fontWeight="bold">
                  <h3>
                    {/* Stretched over the whole card so the card itself is the trigger */}
                    <Collapsible.Trigger
                      textAlign="start"
                      cursor="pointer"
                      _after={{ content: '""', position: 'absolute', inset: 0 }}
                      _focusVisible={{
                        outline: 'none',
                        _after: {
                          outline: '2px solid',
                          outlineColor: 'colorPalette.focusRing',
                          outlineOffset: '-2px',
                          borderRadius: 'l3',
                        },
                      }}
                    >
                      {capability.title}
                    </Collapsible.Trigger>
                  </h3>
                </Card.Title>
              </Card.Body>
            </Card.Root>
            <Collapsible.Content>
              <Box fontSize="md" pt="4" px={{ base: 4, md: 6 }} pb="2">
                {capability.content}
              </Box>
            </Collapsible.Content>
          </Collapsible.Root>
        </Box>
      ))}
    </Flex>
  );
}
