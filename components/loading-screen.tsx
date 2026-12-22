'use client';

import { Box, Flex, Image, ProgressCircle } from '@chakra-ui/react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

// Keep in sync with the #loading-screen transitions in app/globals.css
const FADE_MS = 600;
// Remove the screen anyway if the done marker never arrives, e.g. the stream breaks
const SAFETY_TIMEOUT_MS = 15000;
// One full in-and-out cycle per text; the second text starts halfway through
const TEXT_CYCLE_S = 5;
const TEXTS = ['Loading...', 'กำลังโหลด...'];

const DoneContext = createContext<() => void>(() => {});

// Render inside a Suspense boundary of <LoadingScreen>. Its marker element hides the screen with CSS
// (see app/globals.css) as soon as it is in the page, before any JS runs. When it is part of the
// prerendered HTML, the screen is never seen at all.
export function LoadingScreenDone() {
  const done = useContext(DoneContext);
  useEffect(done, [done]);
  return <span id="loading-screen-done" hidden />;
}

// A full-page cover in the static shell, shown until <LoadingScreenDone> is on the page
export function LoadingScreen({ children }: { children: ReactNode }) {
  const [gone, setGone] = useState(false);
  const [done, setDone] = useState(false);
  const markDone = useCallback(() => setDone(true), []);

  // Unmount once the CSS fade has finished
  useEffect(() => {
    const timer = setTimeout(() => setGone(true), done ? FADE_MS : SAFETY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [done]);

  return (
    <DoneContext.Provider value={markDone}>
      {children}
      {!gone && (
        <Flex
          id="loading-screen"
          role="status"
          aria-live="polite"
          position="fixed"
          inset="0"
          zIndex="max"
          direction="column"
          align="center"
          justify="center"
          gap={8}
          px={6}
          bg={{ _light: 'white', _dark: 'black' }}
          color={{ _light: 'black', _dark: 'white' }}
        >
          {/* With JS disabled the streamed done marker is never inserted, so don't hide the page */}
          <noscript>
            <style>{'#loading-screen{display:none}'}</style>
          </noscript>
          <Flex direction="column" align="center" gap={12}>
            <Image
              src="/logo.png"
              alt="HDDT International"
              h="auto"
              maxH={{ base: 16, md: 20 }}
              w="auto"
              maxW="80vw"
              objectFit="contain"
            />
            <Flex direction="column" align="center" gap={3}>
              <ProgressCircle.Root value={null} size="md" colorPalette="brand" aria-label="Loading">
                <ProgressCircle.Circle css={{ '--thickness': '{sizes.0.5}' }}>
                  <ProgressCircle.Track />
                  <ProgressCircle.Range />
                </ProgressCircle.Circle>
              </ProgressCircle.Root>
              <Box
                position="relative"
                w="64"
                h="9"
                overflow="hidden"
                fontSize="lg"
                fontWeight="medium"
                _motionReduce={{ h: 'auto' }}
              >
                {TEXTS.map((text, i) => (
                  <Box
                    key={text}
                    as="span"
                    aria-hidden={i > 0 || undefined}
                    position="absolute"
                    inset="0"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    animation={`loadingTextCycle ${TEXT_CYCLE_S}s ease-in-out ${(i * TEXT_CYCLE_S) / TEXTS.length}s infinite both`}
                    // Both texts shown together, one above the other, with no animation
                    _motionReduce={{ animation: 'none', position: 'static' }}
                  >
                    {text}
                  </Box>
                ))}
              </Box>
            </Flex>
          </Flex>
        </Flex>
      )}
    </DoneContext.Provider>
  );
}
