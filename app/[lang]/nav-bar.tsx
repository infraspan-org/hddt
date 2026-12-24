'use client';

import {
  Box,
  Container,
  Flex,
  HStack,
  Icon,
  IconButton,
  Link as ChakraLink,
  Menu,
  Popover,
  Portal,
  RadioCard,
  SimpleGrid,
  Stack,
} from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Suspense, useEffect, useRef, useState } from 'react';
import { LuChevronDown, LuGlobe, LuMoon, LuSun } from 'react-icons/lu';
import { navigateToLocale } from '@/components/loading-screen';
import { LogoLink } from '@/components/logo-link';
import { MobileMenu } from './mobile-menu';

export type NavLinkData = { key: string; href: string; label: string };
// A plain link when `href` is set, otherwise a dropdown of `items`
export type NavEntryData = { key: string; label: string; href?: string; items?: NavLinkData[] };

type NavBarProps = {
  home: NavLinkData;
  entries: NavEntryData[];
  settings: SettingsData;
};

export type SettingsData = {
  label: string;
  themeLabel: string;
  lightLabel: string;
  darkLabel: string;
  languageLabel: string;
  lang: string;
  languages: { locale: string; label: string }[];
};

const NAV_HEIGHT = '20';

// usePathname() needs request data, so it lives inside its own Suspense boundary.
// The fallback renders the same bar, which keeps prerendering static.
export function NavBar(props: NavBarProps) {
  return (
    <Suspense fallback={<NavBarView {...props} pathname="" />}>
      <NavBarWithPathname {...props} />
    </Suspense>
  );
}

function NavBarWithPathname(props: NavBarProps) {
  return <NavBarView {...props} pathname={usePathname()} />;
}

function NavBarView({ home, entries, settings, pathname }: NavBarProps & { pathname: string }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close both overlays whenever the viewport crosses the desktop/mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 80em)');
    const reset = () => {
      setOpenMenu(null);
      setMobileOpen(false);
    };
    mq.addEventListener('change', reset);
    return () => mq.removeEventListener('change', reset);
  }, []);

  return (
    <>
      <Box
        as="header"
        position="fixed"
        top={0}
        insetX={0}
        zIndex="sticky"
        h={NAV_HEIGHT}
        bg={{ base: 'white/60', _dark: 'gray.900/60' }}
        bgGradient="to-b"
        gradientFrom={{ base: 'white/90', _dark: 'white/12' }}
        gradientTo={{ base: 'white/40', _dark: 'white/3' }}
        backdropFilter="auto"
        backdropBlur={{ base: 'md', xl: 'xl' }}
        backdropSaturate={{ base: '1', xl: '1.8' }}
        color="fg"
      >
        <Container maxW="none" h="full" px="0">
          <Flex flex="1" h="full" align="center" justify="space-between" gap={4} mx="6">
            <LogoLink href={home.href} label={home.label} alignSelf="center" maxW={{ base: '50%', xl: 'full' }} />
            <HStack as="nav" aria-label="Main" display={{ base: 'none', xl: 'flex' }} gap={{ xl: 4, '2xl': 7 }}>
              {entries.map((entry) =>
                entry.items ? (
                  <NavDropdown
                    key={entry.key}
                    entry={entry}
                    open={openMenu === entry.key}
                    onOpenChange={(open) => setOpenMenu(open ? entry.key : null)}
                  />
                ) : (
                  <NavLink key={entry.key} href={entry.href ?? '#'}>
                    {entry.label}
                  </NavLink>
                )
              )}
              <SettingsMenu settings={settings} pathname={pathname} />
            </HStack>
            <HStack display={{ base: 'flex', xl: 'none' }} gap={3}>
              <SettingsMenu settings={settings} pathname={pathname} />
              <MobileMenu open={mobileOpen} setOpen={setMobileOpen} home={home} entries={entries} />
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Box h={NAV_HEIGHT} aria-hidden />
    </>
  );
}

function NavDropdown({
  entry,
  open,
  onOpenChange,
}: {
  entry: NavEntryData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Hover opens the menu; a short delay on leaving lets the pointer cross the gap to the portaled content
  const hoverOpen = () => {
    clearTimeout(timer.current);
    onOpenChange(true);
  };
  const hoverClose = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onOpenChange(false), 120);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Menu.Root open={open} onOpenChange={(e) => onOpenChange(e.open)} positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <ChakraLink
          as="button"
          color="fg"
          cursor="pointer"
          fontSize="md"
          whiteSpace="nowrap"
          _hover={{ textDecoration: 'underline' }}
          onPointerEnter={(e) => e.pointerType === 'mouse' && hoverOpen()}
          onPointerLeave={(e) => e.pointerType === 'mouse' && hoverClose()}
        >
          <HStack as="span" gap={1}>
            {entry.label}
            <Icon
              size="sm"
              transition="transform 0.2s"
              transform={open ? 'rotate(180deg)' : 'none'}
              _motionReduce={{ transition: 'none' }}
            >
              <LuChevronDown />
            </Icon>
          </HStack>
        </ChakraLink>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content
            onPointerEnter={(e) => e.pointerType === 'mouse' && hoverOpen()}
            onPointerLeave={(e) => e.pointerType === 'mouse' && hoverClose()}
          >
            {entry.items?.map(({ key, href, label }) => (
              <Menu.Item key={key} value={key} asChild cursor="pointer" minH="11">
                <Link href={href}>{label}</Link>
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

function NavLink({ href, onClick, children }: { href: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <ChakraLink asChild color="fg" whiteSpace="nowrap" _hover={{ textDecoration: 'underline' }}>
      <Link href={href} onClick={onClick}>
        {children}
      </Link>
    </ChakraLink>
  );
}

function SettingsMenu({ settings, pathname }: { settings: SettingsData; pathname: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const { label, themeLabel, lightLabel, darkLabel, languageLabel, lang, languages } = settings;
  const themes = [
    { value: 'light', label: lightLabel, icon: <LuSun /> },
    { value: 'dark', label: darkLabel, icon: <LuMoon /> },
  ];

  // Chakra tints a focused card, which looked like "selected" on whichever card kept focus; only the checked card gets a fill
  const radioItemProps = {
    _focus: { bg: 'transparent' },
    _checked: { _focus: { bg: 'colorPalette.subtle' } },
    _focusVisible: { outline: 'md', outlineColor: 'colorPalette.focusRing', outlineOffset: '0.5' },
  } as const;

  const pathFor = (locale: string) => {
    const rest = pathname.split('/').slice(2).join('/');
    return `/${locale}${rest ? `/${rest}` : ''}`;
  };

  const changeLanguage = (locale: string) => {
    if (locale === lang) return;
    setOpen(false);
    navigateToLocale(pathFor(locale));
  };

  const onOpenChange = (next: boolean) => setOpen(next);

  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(e) => onOpenChange(e.open)}
      positioning={{ placement: 'bottom-end' }}
    >
      <Popover.Trigger asChild>
        <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label={label}>
          <LuGlobe />
        </IconButton>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="80">
            <Popover.Body>
              <Stack gap={5}>
                <RadioCard.Root size="sm" variant="surface" colorPalette="secondary" value={lang}>
                  <RadioCard.Label>{languageLabel}</RadioCard.Label>
                  <SimpleGrid columns={2} gap={3}>
                    {languages.map(({ locale, label }) => (
                      <RadioCard.Item
                        key={locale}
                        value={locale}
                        {...radioItemProps}
                        // The radio is already checked for the current language and won't report a change, so also act on click
                        onClick={() => changeLanguage(locale)}
                      >
                        <RadioCard.ItemHiddenInput />
                        <RadioCard.ItemControl>
                          <RadioCard.ItemContent>
                            <RadioCard.ItemText>{label}</RadioCard.ItemText>
                          </RadioCard.ItemContent>
                          <RadioCard.ItemIndicator />
                        </RadioCard.ItemControl>
                      </RadioCard.Item>
                    ))}
                  </SimpleGrid>
                </RadioCard.Root>
                <RadioCard.Root
                  size="sm"
                  variant="surface"
                  colorPalette="secondary"
                  value={resolvedTheme ?? null}
                  onValueChange={(e) => {
                    if (!e.value) return;
                    setTheme(e.value);
                    setOpen(false);
                  }}
                >
                  <RadioCard.Label>{themeLabel}</RadioCard.Label>
                  <SimpleGrid columns={2} gap={3}>
                    {themes.map((item) => (
                      <RadioCard.Item key={item.value} value={item.value} {...radioItemProps}>
                        <RadioCard.ItemHiddenInput />
                        <RadioCard.ItemControl>
                          <RadioCard.ItemContent>
                            <Icon size="xl" color="fg.muted" mb="2">
                              {item.icon}
                            </Icon>
                            <RadioCard.ItemText>{item.label}</RadioCard.ItemText>
                          </RadioCard.ItemContent>
                          <RadioCard.ItemIndicator />
                        </RadioCard.ItemControl>
                      </RadioCard.Item>
                    ))}
                  </SimpleGrid>
                </RadioCard.Root>
              </Stack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
