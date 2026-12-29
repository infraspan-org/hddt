'use client';

import {
  Box,
  Button,
  Container,
  Flex,
  HStack,
  Icon,
  IconButton,
  Popover,
  Portal,
  RadioCard,
  SimpleGrid,
  Stack,
} from '@chakra-ui/react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Suspense, useEffect, useState } from 'react';
import { LuGlobe, LuMoon, LuPhone, LuSun } from 'react-icons/lu';
import { LogoLink } from './logo-link';
import { MobileMenu } from './mobile-menu';

export type NavLinkData = { key: string; href: string; label: string };
// A plain link when `href` is set, otherwise a dropdown of `items`
export type NavEntryData = { key: string; label: string; href?: string; items?: NavLinkData[] };

type NavBarProps = {
  home: NavLinkData;
  entries: NavEntryData[];
  menuLabels: MenuLabels;
  settings: SettingsData;
};

export type MenuLabels = { open: string; close: string; main: string };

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
const CONTACT_KEY = 'nav_contact_us';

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

function NavBarView({ home, entries, menuLabels, settings, pathname }: NavBarProps & { pathname: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close the settings popover when the page changes
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setSettingsOpen(false);
  }

  const changeMobileOpen = (next: boolean) => {
    if (next) setSettingsOpen(false);
    setMobileOpen(next);
  };

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const contact = entries.find((entry) => entry.key === CONTACT_KEY);
  const menuEntries = entries.filter((entry) => entry.key !== CONTACT_KEY);

  return (
    <>
      <Box
        as="header"
        position="fixed"
        top={0}
        insetX={0}
        zIndex="sticky"
        h={NAV_HEIGHT}
        id="site-header"
        bg={{ base: 'white', _dark: 'gray.900' }}
        borderBottomWidth="1px"
        borderColor="border"
        boxShadow={scrolled ? 'sm' : 'none'}
        transition="box-shadow 0.3s ease"
        color="fg"
      >
        <Container maxW="none" h="full" px="0">
          <Flex flex="1" h="full" align="center" justify="space-between" gap={{ base: 8, md: 4 }} mx="6">
            <LogoLink href={home.href} label={home.label} alignSelf="center" maxW="50%" />
            <HStack gap={2}>
              {contact && (
                // Icon only on very small screens; the label stays as the accessible name
                <Button asChild colorPalette="accent" borderRadius="full" px={{ base: 0, sm: 4 }} minW="10">
                  <Link href={contact.href ?? '#'} aria-label={contact.label}>
                    <LuPhone />
                    <Box as="span" display={{ base: 'none', sm: 'inline' }}>
                      {contact.label}
                    </Box>
                  </Link>
                </Button>
              )}
              <MobileMenu
                open={mobileOpen}
                setOpen={changeMobileOpen}
                home={home}
                entries={menuEntries}
                labels={menuLabels}
              />
              <SettingsMenu settings={settings} pathname={pathname} open={settingsOpen} setOpen={setSettingsOpen} />
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Box h={NAV_HEIGHT} aria-hidden />
    </>
  );
}

function SettingsMenu({
  settings,
  pathname,
  open,
  setOpen,
}: {
  settings: SettingsData;
  pathname: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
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
    router.push(pathFor(locale));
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
