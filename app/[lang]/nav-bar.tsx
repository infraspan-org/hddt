'use client';

import {
  Accordion,
  Box,
  Button,
  Container,
  Drawer,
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
import { Suspense, useEffect, useState } from 'react';
import {
  LuChevronDown,
  LuGlobe,
  LuHardHat,
  LuHouse,
  LuMapPin,
  LuMenu,
  LuMoon,
  LuNewspaper,
  LuPhone,
  LuSun,
  LuUser,
  LuX,
} from 'react-icons/lu';
import { navigateToLocale } from '@/components/loading-screen';
import { LogoLink } from '@/components/logo-link';

export type NavLinkData = { key: string; href: string; label: string };

type NavBarProps = {
  home: NavLinkData;
  links: NavLinkData[];
  locations: { label: string; items: NavLinkData[] };
  contact: NavLinkData;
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

const linkIcons: Record<string, React.ReactNode> = {
  nav_about_us: <LuUser />,
  nav_projects: <LuHardHat />,
  nav_news: <LuNewspaper />,
};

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

function NavBarView({ home, links, locations, contact, settings, pathname }: NavBarProps & { pathname: string }) {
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
        bg={{ base: 'white/60', _dark: 'gray.900/60' }}
        bgGradient="to-b"
        gradientFrom={{ base: 'white/90', _dark: 'white/12' }}
        gradientTo={{ base: 'white/40', _dark: 'white/3' }}
        backdropFilter="auto"
        backdropBlur="xl"
        backdropSaturate="1.8"
        color="fg"
      >
        <Container maxW="none" h="full" px="0">
          <Flex flex="1" h="full" align="center" justify="space-between" gap={4} mx={{ base: 5, sm: 9, md: 14 }}>
            <LogoLink href={home.href} label={home.label} alignSelf="center" maxW={{ base: '50%', lg: 'full' }} />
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
                    <HStack as="span" gap={1}>
                      {locations.label}
                      <Icon
                        size="sm"
                        transition="transform 0.2s"
                        transform={locationsOpen ? 'rotate(180deg)' : 'none'}
                        _motionReduce={{ transition: 'none' }}
                      >
                        <LuChevronDown />
                      </Icon>
                    </HStack>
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
              <HStack gap={2}>
                <ContactButton contact={contact} style={activeStyle(contact.href)} />
                <SettingsMenu settings={settings} pathname={pathname} />
              </HStack>
            </HStack>
            <HStack display={{ base: 'flex', lg: 'none' }} gap={3}>
              <SettingsMenu settings={settings} pathname={pathname} />
              <MobileMenu
                open={mobileOpen}
                setOpen={setMobileOpen}
                links={links}
                locations={locations}
                contact={contact}
                isActive={isActive}
                activeStyle={activeStyle}
                home={home}
              />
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
      variant={fullWidth ? 'solid' : 'subtle'}
      colorPalette="secondary"
      fontSize="md"
      w={fullWidth ? 'full' : undefined}
      size={fullWidth ? 'lg' : 'sm'}
      {...style}
    >
      <Link href={contact.href} onClick={onClick}>
        <LuPhone />
        {contact.label}
      </Link>
    </Button>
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

function MobileMenu({
  home,
  links,
  locations,
  contact,
  open,
  setOpen,
  isActive,
  activeStyle,
}: Omit<NavBarProps, 'settings'> & {
  open: boolean;
  setOpen: (open: boolean) => void;
  isActive: (href: string) => boolean;
  activeStyle: (href: string) => { fontWeight: string; textDecoration?: string };
}) {
  const close = () => setOpen(false);

  return (
    <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} size="full" placement="end">
      <Drawer.Trigger asChild>
        <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label="Menu">
          <LuMenu />
        </IconButton>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content>
            <Drawer.Header justifyContent="flex-end" px={5} h={NAV_HEIGHT} flexShrink={0}>
              <Drawer.CloseTrigger asChild position="static">
                <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label="Close">
                  <LuX />
                </IconButton>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body display="flex" flexDirection="column" px={5} pt={3} pb={6}>
              <Stack as="nav" aria-label="Main" gap={2} flex="1">
                <MobileNavLink href={home.href} active={isActive(home.href)} onClick={close} icon={<LuHouse />}>
                  {home.label}
                </MobileNavLink>
                {links.map(({ key, href, label }) => (
                  <MobileNavLink key={key} href={href} active={isActive(href)} onClick={close} icon={linkIcons[key]}>
                    {label}
                  </MobileNavLink>
                ))}
                <Accordion.Root collapsible defaultValue={['locations']} variant="plain">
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
                      <LuMapPin />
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
              </Stack>
              <ContactButton contact={contact} style={activeStyle(contact.href)} fullWidth onClick={close} />
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
function MobileNavLink({
  href,
  active,
  onClick,
  icon,
  children,
}: {
  href: string;
  active: boolean;
  onClick?: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <ChakraLink
      asChild
      display="flex"
      alignItems="center"
      gap={2}
      px={3}
      py={2}
      fontSize="md"
      color="fg"
      fontWeight={active ? 'bold' : 'normal'}
      textDecoration={active ? 'underline' : 'none'}
      _hover={{ textDecoration: 'underline' }}
    >
      <Link href={href} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {icon}
        {children}
      </Link>
    </ChakraLink>
  );
}
