'use client';

import { Box, Flex, Image, ProgressCircle } from '@chakra-ui/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

// Keep in sync with the #loading-screen transitions in app/globals.css
const FADE_MS = 600;
// Remove the screen anyway if the done marker never arrives, e.g. the stream breaks
const SAFETY_TIMEOUT_MS = 15000;
// One full in-and-out cycle per text; the second text starts halfway through
const TEXT_CYCLE_S = 5;
const TEXTS = ['Loading...', 'กำลังโหลด...'];

// Shared look of the initial and navigation loading screens
const coverProps = {
  role: 'status',
  'aria-live': 'polite',
  position: 'fixed',
  inset: '0',
  zIndex: 'max',
  direction: 'column',
  align: 'center',
  justify: 'center',
  gap: 8,
  px: 6,
  bg: { _light: 'white', _dark: 'black' },
  color: { _light: 'black', _dark: 'white' },
} as const;

function LoadingScreenContent() {
  return (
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
  );
}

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
        <Flex id="loading-screen" {...coverProps}>
          {/* With JS disabled the streamed done marker is never inserted, so don't hide the page */}
          <noscript>
            <style>{'#loading-screen{display:none}'}</style>
          </noscript>
          <LoadingScreenContent />
        </Flex>
      )}
    </DoneContext.Provider>
  );
}

// Language/country switches load the next page before showing it, which can take a moment the first time.
// The previous page is kept (hidden) for back navigation, so the pending state lives outside React:
// the old page shows the screen while waiting, and the new page starts with it up and fades it out.
let pendingLang: string | null = null;
const listeners = new Set<() => void>();
const setPendingLang = (lang: string | null) => {
  pendingLang = lang;
  listeners.forEach((l) => l());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Call right before navigating to another locale's route
export function startNavigationLoading(targetLang: string) {
  setPendingLang(targetLang);
}

export function NavigationLoadingScreen({ lang }: { lang: string }) {
  const pending = useSyncExternalStore(
    subscribe,
    () => pendingLang,
    () => null
  );
  const active = pending !== null;
  const [mounted, setMounted] = useState(false);
  // The arriving page shows it straight away instead of fading in again
  const [arrived, setArrived] = useState(() => pendingLang === lang);
  if (active && !mounted) setMounted(true);

  // Drop it when this page gets hidden, so it doesn't reappear when navigating back
  useEffect(
    () => () => {
      setMounted(false);
      setArrived(false);
    },
    []
  );

  // This is the page being navigated to: it's on screen now, so fade out
  useEffect(() => {
    if (pending !== lang) return;
    const frame = requestAnimationFrame(() => setPendingLang(null));
    return () => cancelAnimationFrame(frame);
  }, [pending, lang]);

  // Locks scrolling (see globals.css)
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    html.setAttribute('data-navigation-loading', '');
    return () => html.removeAttribute('data-navigation-loading');
  }, [active]);

  useEffect(() => {
    if (active) {
      const timer = setTimeout(() => setPendingLang(null), SAFETY_TIMEOUT_MS);
      return () => clearTimeout(timer);
    }
    if (mounted) {
      const timer = setTimeout(() => {
        setMounted(false);
        setArrived(false);
      }, FADE_MS);
      return () => clearTimeout(timer);
    }
  }, [active, mounted]);

  if (!mounted) return null;
  return (
    <Flex
      id="navigation-loading-screen"
      data-active={active || undefined}
      {...coverProps}
      opacity={active ? 1 : 0}
      pointerEvents={active ? 'auto' : 'none'}
      transition={`opacity ${FADE_MS}ms ease-in-out`}
      animation={arrived ? undefined : 'fade-in 200ms ease-out'}
      _motionReduce={{ transition: 'none', animation: 'none' }}
    >
      <Box
        transform={active ? 'none' : 'scale(1.08)'}
        transition={`transform ${FADE_MS}ms ease-in-out`}
        _motionReduce={{ transform: 'none', transition: 'none' }}
      >
        <LoadingScreenContent />
      </Box>
    </Flex>
  );
}
