'use client';

import {
  Accordion,
  Box,
  Button,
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
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Suspense, useEffect, useState } from 'react';
import { LuArrowUpRight, LuChevronDown, LuGlobe, LuMenu, LuMoon, LuSun } from 'react-icons/lu';
import { startNavigationLoading } from '@/components/loading-screen';
import { LogoLink } from '@/components/logo-link';
import { thaiLanguageKey } from '@/lib/i18n';

export type NavLinkData = { key: string; href: string; label: string };

type NavBarProps = {
  home: NavLinkData;
  links: NavLinkData[];
  locations: { label: string; items: NavLinkData[] };
  contact: NavLinkData;
  menuLabel: string;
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
// The fallback renders the same bar with no active link, which keeps prerendering static.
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

function NavBarView({
  home,
  links,
  locations,
  contact,
  menuLabel,
  settings,
  pathname,
}: NavBarProps & { pathname: string }) {
  const [locationsOpen, setLocationsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close both overlays whenever the viewport crosses the desktop/mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64em)');
    const reset = () => {
      setLocationsOpen(false);
      setMobileOpen(false);
    };
    mq.addEventListener('change', reset);
    return () => mq.removeEventListener('change', reset);
  }, []);

  const isActive = (href: string) => (href === home.href ? pathname === href : pathname.startsWith(href));
  const activeStyle = (href: string) =>
    isActive(href) ? { fontWeight: 'bold', textDecoration: 'underline' } : { fontWeight: 'normal' };

  return (
    <>
      <Box
        as="header"
        position="fixed"
        top={0}
        insetX={0}
        zIndex="sticky"
        h={NAV_HEIGHT}
        bg={{ base: 'white/60', _dark: 'gray.950/60' }}
        bgGradient="to-b"
        gradientFrom={{ base: 'white/90', _dark: 'white/12' }}
        gradientTo={{ base: 'white/40', _dark: 'white/3' }}
        backdropFilter="auto"
        backdropBlur="xl"
        backdropSaturate="1.8"
        borderBottom="sm"
        borderColor={{ base: 'white/70', _dark: 'white/15' }}
        boxShadow={{
          base: 'inset 0 {spacing.0.5} 0 {colors.white}, 0 {spacing.1.5} {spacing.5} {colors.black/30}',
          _dark: 'inset 0 {spacing.0.5} 0 {colors.white/20}, 0 {spacing.1.5} {spacing.5} {colors.black/50}',
        }}
        color="fg"
      >
        <Container maxW="none" h="full" px="0">
          <Flex flex="1" h="full" align="center" justify="space-between" gap={4} mx={{ base: 5, sm: 9, md: 14 }}>
            <LogoLink href={home.href} label={home.label} alignSelf="center" />
            <HStack as="nav" aria-label="Main" display={{ base: 'none', lg: 'flex' }} gap={{ lg: 5, xl: 7, '2xl': 8 }}>
              {links.map(({ key, href, label }) => (
                <NavLink key={key} href={href} active={isActive(href)}>
                  {label}
                </NavLink>
              ))}
              <Menu.Root
                open={locationsOpen}
                onOpenChange={(e) => setLocationsOpen(e.open)}
                positioning={{ placement: 'bottom-start' }}
              >
                <Menu.Trigger asChild>
                  <ChakraLink
                    as="button"
                    color="fg"
                    cursor="pointer"
                    fontSize="md"
                    fontWeight="normal"
                    _hover={{ textDecoration: 'underline' }}
                  >
                    {locations.label}
                    <LuChevronDown />
                  </ChakraLink>
                </Menu.Trigger>
                <Portal>
                  <Menu.Positioner>
                    <Menu.Content>
                      {locations.items.map(({ key, href, label }) => (
                        <Menu.Item key={key} value={key} asChild cursor="pointer" minH="11">
                          <Link href={href}>{label}</Link>
                        </Menu.Item>
                      ))}
                    </Menu.Content>
                  </Menu.Positioner>
                </Portal>
              </Menu.Root>
              <ContactButton contact={contact} style={activeStyle(contact.href)} />
              <SettingsMenu settings={settings} pathname={pathname} />
            </HStack>
            <HStack display={{ base: 'flex', lg: 'none' }} gap={3}>
              <MobileMenu
                open={mobileOpen}
                setOpen={setMobileOpen}
                links={links}
                locations={locations}
                contact={contact}
                menuLabel={menuLabel}
                isActive={isActive}
                activeStyle={activeStyle}
              />
              <SettingsMenu settings={settings} pathname={pathname} />
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Box h={NAV_HEIGHT} aria-hidden />
    </>
  );
}

function NavLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <ChakraLink
      asChild
      color="fg"
      fontWeight={active ? 'bold' : 'normal'}
      textDecoration={active ? 'underline' : 'none'}
      _hover={{ textDecoration: 'underline' }}
    >
      <Link href={href} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {children}
      </Link>
    </ChakraLink>
  );
}

function ContactButton({
  contact,
  style,
  fullWidth,
  onClick,
}: {
  contact: NavLinkData;
  style: { fontWeight: string; textDecoration?: string };
  fullWidth?: boolean;
  onClick?: () => void;
}) {
  return (
    <Button
      asChild
      variant="solid"
      colorPalette="secondary"
      fontSize="md"
      h={fullWidth ? '12' : undefined}
      w={fullWidth ? 'full' : undefined}
      {...style}
    >
      <Link href={contact.href} onClick={onClick}>
        {contact.label}
        <LuArrowUpRight />
      </Link>
    </Button>
  );
}

function SettingsMenu({ settings, pathname }: { settings: SettingsData; pathname: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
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

  // Thailand visitors who picked a language get it on every Thailand page, however they arrived
  useEffect(() => {
    if (languages.length === 0) return;
    try {
      const saved = localStorage.getItem(thaiLanguageKey);
      if (saved && saved !== lang && languages.some((l) => l.locale === saved)) {
        // The page has been covered by the loading screen since before it showed (see app/[lang]/layout.tsx)
        startNavigationLoading(saved, () => router.replace(pathFor(saved)));
      }
    } catch {
      // Storage unavailable; keep the language of the current route
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const changeLanguage = (locale: string) => {
    try {
      localStorage.setItem(thaiLanguageKey, locale);
    } catch {
      // The choice just isn't remembered
    }
    if (locale === lang) return;
    setOpen(false);
    // Covers the page until the new language's page is shown
    startNavigationLoading(locale, () => router.push(pathFor(locale)));
  };

  // Start loading the other languages as soon as the menu opens, so switching is quicker
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) languages.filter((l) => l.locale !== lang).forEach((l) => router.prefetch(pathFor(l.locale)));
  };

  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(e) => onOpenChange(e.open)}
      positioning={{ placement: 'bottom-end' }}
    >
      <Popover.Trigger asChild>
        <IconButton
          size="sm"
          variant={open ? 'solid' : 'surface'}
          rounded="full"
          colorPalette="secondary"
          aria-label={label}
        >
          <LuGlobe />
        </IconButton>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="80">
            <Popover.Body>
              <Stack gap={5}>
                <RadioCard.Root
                  size="sm"
                  variant="surface"
                  colorPalette="secondary"
                  value={resolvedTheme ?? null}
                  onValueChange={(e) => e.value && setTheme(e.value)}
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
                {languages.length > 0 && (
                  <RadioCard.Root
                    size="sm"
                    variant="surface"
                    colorPalette="secondary"
                    value={lang}
                    onValueChange={(e) => e.value && changeLanguage(e.value)}
                  >
                    <RadioCard.Label>{languageLabel}</RadioCard.Label>
                    <SimpleGrid columns={2} gap={3}>
                      {languages.map(({ locale, label }) => (
                        <RadioCard.Item
                          key={locale}
                          value={locale}
                          {...radioItemProps}
                          // Picking the current language changes nothing, so just close the menu
                          onClick={locale === lang ? () => setOpen(false) : undefined}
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
                )}
              </Stack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

function MobileMenu({
  links,
  locations,
  contact,
  menuLabel,
  open,
  setOpen,
  isActive,
  activeStyle,
}: Omit<NavBarProps, 'home' | 'settings'> & {
  open: boolean;
  setOpen: (open: boolean) => void;
  isActive: (href: string) => boolean;
  activeStyle: (href: string) => { fontWeight: string; textDecoration?: string };
}) {
  const close = () => setOpen(false);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      positioning={{
        strategy: 'fixed',
        placement: 'bottom-start',
        sameWidth: true,
        offset: { mainAxis: 0 },
        // Anchor to the full-width header so the popover spans the viewport
        getAnchorRect: () => ({ x: 0, y: 0, width: document.documentElement.clientWidth, height: 80 }),
      }}
    >
      <Popover.Trigger asChild>
        <Button size="sm" variant={open ? 'solid' : 'surface'} colorPalette="secondary">
          {menuLabel}
          <LuMenu />
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            w="full"
            maxW="none"
            maxH="calc(100dvh - {sizes.20})"
            overflowY="auto"
            borderRadius="0"
            borderColor="border.muted"
          >
            <Popover.Body pt={3} px={5} pb={6}>
              <Stack as="nav" aria-label="Main" gap={2}>
                {links.map(({ key, href, label }) => (
                  <MobileNavLink key={key} href={href} active={isActive(href)} onClick={close}>
                    {label}
                  </MobileNavLink>
                ))}
                <Accordion.Root collapsible variant="plain">
                  <Accordion.Item value="locations" borderBottomWidth="0">
                    <Accordion.ItemTrigger
                      px={3}
                      h="10"
                      justifyContent="flex-start"
                      gap={2}
                      cursor="pointer"
                      color="fg"
                      fontSize="md"
                      lineHeight="inherit"
                      fontWeight="normal"
                      _hover={{ textDecoration: 'underline' }}
                    >
                      {locations.label}
                      <Accordion.ItemIndicator>
                        <LuChevronDown />
                      </Accordion.ItemIndicator>
                    </Accordion.ItemTrigger>
                    <Accordion.ItemContent>
                      <Accordion.ItemBody pb={0} pt={2} pl={3}>
                        <Stack gap={2}>
                          {locations.items.map(({ key, href, label }) => (
                            <MobileNavLink key={key} href={href} active={false} onClick={close}>
                              {label}
                            </MobileNavLink>
                          ))}
                        </Stack>
                      </Accordion.ItemBody>
                    </Accordion.ItemContent>
                  </Accordion.Item>
                </Accordion.Root>
                <ContactButton contact={contact} style={activeStyle(contact.href)} fullWidth onClick={close} />
              </Stack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

function MobileNavLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <ChakraLink
      asChild
      display="block"
      px={3}
      py={2}
      fontSize="md"
      color="fg"
      fontWeight={active ? 'bold' : 'normal'}
      textDecoration={active ? 'underline' : 'none'}
      _hover={{ textDecoration: 'underline' }}
    >
      <Link href={href} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {children}
      </Link>
    </ChakraLink>
  );
}
