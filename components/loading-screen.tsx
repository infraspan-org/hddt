'use client';

import { Box, Flex, Image, ProgressCircle } from '@chakra-ui/react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

const FADE_MS = 600;
// Reveal the site anyway if the done signal never arrives, e.g. the stream breaks
const SAFETY_TIMEOUT_MS = 15000;
// One full in-and-out cycle per text; the second text starts halfway through
const TEXT_CYCLE_S = 5;
const TEXTS = ['Loading...', 'กำลังโหลด...'];

const DoneContext = createContext<() => void>(() => {});

// Render inside a Suspense boundary of <LoadingScreen>; mounting it fades the screen out
export function LoadingScreenDone() {
  const done = useContext(DoneContext);
  useEffect(done, [done]);
  return null;
}

// A full-page cover shown in the static shell until <LoadingScreenDone> mounts.
// It is server-rendered, so it covers the page from the first paint, before any JS runs.
export function LoadingScreen({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'fading' | 'gone'>('loading');
  const done = useCallback(() => setState((s) => (s === 'loading' ? 'fading' : s)), []);

  useEffect(() => {
    if (state === 'loading') {
      const timer = setTimeout(done, SAFETY_TIMEOUT_MS);
      return () => clearTimeout(timer);
    }
    if (state === 'fading') {
      const timer = setTimeout(() => setState('gone'), FADE_MS);
      return () => clearTimeout(timer);
    }
  }, [state, done]);

  const fading = state === 'fading';

  return (
    <DoneContext.Provider value={done}>
      {children}
      {state !== 'gone' && (
        <Flex
          id="loading-screen"
          role="status"
          aria-live="polite"
          aria-busy={!fading}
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
          opacity={fading ? 0 : 1}
          pointerEvents={fading ? 'none' : 'auto'}
          transition={`opacity ${FADE_MS}ms ease-in-out`}
          _motionReduce={{ transition: 'none' }}
        >
          {/* Without JS the done signal can't fire, so don't hide the page */}
          <noscript>
            <style>{'#loading-screen{display:none}'}</style>
          </noscript>
          <Flex
            direction="column"
            align="center"
            gap={12}
            transform={fading ? 'scale(1.08)' : 'scale(1)'}
            transition={`transform ${FADE_MS}ms ease-in-out`}
            _motionReduce={{ transform: 'none', transition: 'none' }}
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
            <Flex direction="column" align="center" gap={3}>
              <ProgressCircle.Root value={null} size="md" colorPalette="brand" aria-label="Loading">
                <ProgressCircle.Circle css={{ '--thickness': '2px' }}>
                  <ProgressCircle.Track />
                  <ProgressCircle.Range />
                </ProgressCircle.Circle>
              </ProgressCircle.Root>
              <Box
                position="relative"
                w="16rem"
                h="2em"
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
