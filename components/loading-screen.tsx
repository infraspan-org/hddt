'use client';

import { Box, Flex, Image, ProgressCircle } from '@chakra-ui/react';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';

const FADE_MS = 600;
const FADE_IN_MS = 200;
// How long the screen stays up at least, so a fast switch doesn't flicker
const MIN_VISIBLE_MS = 3000;
// Remove the screen anyway if the new page never shows, e.g. the navigation fails
const SAFETY_TIMEOUT_MS = 15000;
// One full in-and-out cycle per text; the second text starts halfway through
const TEXT_CYCLE_S = 5;
const TEXTS = ['Loading...', 'กำลังโหลด...'];

// Shared look of the loading screen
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

// Set on `window` by the inline script below while the page was opened by a language switch
export const localeRedirectFlag = '__hddtLocaleRedirect';
type FlagWindow = Window & { [localeRedirectFlag]?: boolean };

// Set in sessionStorage while a language switch loads the next page, so that page starts with the screen up
export const languageSwitchKey = 'hddt:language-switch';

// Runs before the first paint of a page opened by a language switch, so the screen covers it right away.
// Removed again after a while in case the hand-over to NavigationLoadingScreen never happens.
const script = `(function(){try{
if(sessionStorage.getItem(${JSON.stringify(languageSwitchKey)})===null)return;
var html=document.documentElement;
window.${localeRedirectFlag}=true;
html.setAttribute('data-locale-redirect','');
window.addEventListener('load',function(){setTimeout(function(){window.${localeRedirectFlag}=false;html.removeAttribute('data-locale-redirect')},10000)});
}catch(e){}})()`;

const noop = () => () => {};

// The same screen, rendered with the page but hidden by CSS (globals.css) unless the page was opened by a language
// switch. NavigationLoadingScreen then takes over and fades it out.
export function LocaleRedirectScreen() {
  // The script only matters in the HTML from the server. It's kept while hydrating so the markup matches.
  const serverHtml = useSyncExternalStore(
    noop,
    () => false,
    () => true
  );
  // React resets the <html> attributes when it hydrates, which drops the one the script set; put it back before the paint
  useLayoutEffect(() => {
    if ((window as FlagWindow)[localeRedirectFlag]) document.documentElement.setAttribute('data-locale-redirect', '');
  }, []);

  return (
    <>
      {serverHtml && <script dangerouslySetInnerHTML={{ __html: script }} />}
      <Flex id="locale-redirect-screen" {...coverProps}>
        <LoadingScreenContent />
      </Flex>
    </>
  );
}

// Language switches load the next page before showing it, which can take a moment the first time.
// The previous page is kept (hidden) for back navigation, so the pending state lives outside React:
// the old page shows the screen while waiting, and the new page starts with it up and fades it out.
let pendingLang: string | null = null;
let startedAt = 0;
const listeners = new Set<() => void>();
const setPendingLang = (lang: string | null) => {
  pendingLang = lang;
  listeners.forEach((l) => l());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Shows the screen, then calls `navigate` once it fully covers the page. Anything closing underneath
// (e.g. the settings popover) has finished by then, so it can't get stuck on the page kept for back navigation.
export function startNavigationLoading(targetLang: string, navigate: () => void) {
  startedAt = Date.now();
  setPendingLang(targetLang);
  setTimeout(navigate, FADE_IN_MS + 50);
}

// Every locale is a separate root layout instance, so moving between them is always a full page load: soft navigations
// kept the previous locale's tree around and its Emotion global styles could be removed from under the visible page,
// leaving it unstyled until refresh.
export function navigateToLocale(path: string, replace = false) {
  const go = () => (replace ? location.replace(path) : location.assign(path));
  const [, targetLocale] = path.split('/');
  const [, currentLocale] = location.pathname.split('/');
  if (targetLocale === currentLocale) return go();
  try {
    sessionStorage.setItem(languageSwitchKey, '1');
  } catch {
    // The next page just loads without the screen
  }
  startNavigationLoading(targetLocale, go);
}

export function NavigationLoadingScreen({ lang }: { lang: string }) {
  const pending = useSyncExternalStore(
    subscribe,
    () => pendingLang,
    () => null
  );
  const active = pending !== null;
  const [mounted, setMounted] = useState(false);
  // The arriving page (new, or the hidden one shown again on going back) shows it straight away instead of fading in again
  const [arrived, setArrived] = useState(false);
  if (active && !mounted) setMounted(true);
  if (pending === lang && !arrived) setArrived(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(languageSwitchKey) === null) return;
      sessionStorage.removeItem(languageSwitchKey);
    } catch {
      return;
    }
    startedAt = Date.now();
    setPendingLang(lang);
  }, [lang]);

  // Coming back to this page from the browser's back/forward cache after a switch started: don't leave the screen up
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setPendingLang(null);
        try {
          sessionStorage.removeItem(languageSwitchKey);
        } catch {
          // Nothing to clear
        }
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Drop it when this page gets hidden, so it doesn't reappear when navigating back
  useEffect(
    () => () => {
      setMounted(false);
      setArrived(false);
    },
    []
  );

  // This is the page being navigated to: it's on screen now, so fade out once the minimum time is up
  useEffect(() => {
    if (pending !== lang) return;
    // At least a frame, so the page is painted with the screen up before the fade starts
    const timer = setTimeout(() => setPendingLang(null), Math.max(50, startedAt + MIN_VISIBLE_MS - Date.now()));
    return () => clearTimeout(timer);
  }, [pending, lang]);

  // Locks scrolling (see globals.css). Takes over from LocaleRedirectScreen once this screen has faded in over it.
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    html.setAttribute('data-navigation-loading', '');
    (window as FlagWindow)[localeRedirectFlag] = false;
    setTimeout(() => html.removeAttribute('data-locale-redirect'), FADE_IN_MS);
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
      animation={arrived ? undefined : `fade-in ${FADE_IN_MS}ms ease-out`}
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
