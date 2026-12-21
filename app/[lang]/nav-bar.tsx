'use client';

import {
  Accordion,
  Box,
  Button,
  Container,
  Flex,
  HStack,
  IconButton,
  Link as ChakraLink,
  Menu,
  Popover,
  Portal,
  Stack,
} from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Suspense, useEffect, useState } from 'react';
import { LuArrowUpRight, LuChevronDown, LuMenu, LuMoon, LuSun } from 'react-icons/lu';
import { LogoLink } from '@/components/logo-link';

export type NavLinkData = { key: string; href: string; label: string };

type NavBarProps = {
  home: NavLinkData;
  links: NavLinkData[];
  locations: { label: string; items: NavLinkData[] };
  contact: NavLinkData;
  menuLabel: string;
  colorModeLabel: string;
};

// Exact heights from the design; no spacing token matches them
const NAV_HEIGHT = { base: '74px', lg: '84px' };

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
  colorModeLabel,
  pathname,
}: NavBarProps & { pathname: string }) {
  const [locationsOpen, setLocationsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close both overlays whenever the viewport crosses the desktop/mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 62em)');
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
        backgroundImage={{
          base: 'linear-gradient(180deg, {colors.white/90} 0%, {colors.white/40} 100%)',
          _dark: 'linear-gradient(180deg, {colors.white/12} 0%, {colors.white/3} 100%)',
        }}
        backdropFilter="blur(16px) saturate(180%)"
        borderBottomWidth="1px"
        borderColor={{ base: 'white/70', _dark: 'white/15' }}
        boxShadow={{
          base: 'inset 0 1px 0 {colors.white}, 0 8px 24px {colors.black/35}',
          _dark: 'inset 0 1px 0 {colors.white/20}, 0 8px 24px {colors.black/60}',
        }}
        color="fg"
      >
        <Container maxW="none" h="100%" px="0">
          <Flex flex="1" h="100%" align="center" justify="space-between" gap={4} mx={{ base: 5, sm: 9, md: 14 }}>
            <LogoLink href={home.href} label={home.label} alignSelf="center" />
            <HStack as="nav" aria-label="Main" display={{ base: 'none', lg: 'flex' }} gap={6}>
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
                  <Button
                    variant="plain"
                    color="fg"
                    h="auto"
                    p={0}
                    cursor="pointer"
                    fontSize="md"
                    fontWeight="normal"
                    _hover={{ bg: 'transparent' }}
                  >
                    {locations.label}
                    <LuChevronDown />
                  </Button>
                </Menu.Trigger>
                <Portal>
                  <Menu.Positioner>
                    <Menu.Content>
                      {locations.items.map(({ key, href, label }) => (
                        <Menu.Item key={key} value={key} asChild cursor="pointer" minH="11" borderRadius="md">
                          <Link href={href}>{label}</Link>
                        </Menu.Item>
                      ))}
                    </Menu.Content>
                  </Menu.Positioner>
                </Portal>
              </Menu.Root>
              <ContactButton contact={contact} style={activeStyle(contact.href)} />
              <ColorModeButton label={colorModeLabel} />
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
              <ColorModeButton label={colorModeLabel} />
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
      w={fullWidth ? '100%' : undefined}
      {...style}
    >
      <Link href={contact.href} onClick={onClick}>
        {contact.label}
        <LuArrowUpRight />
      </Link>
    </Button>
  );
}

function ColorModeButton({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // Both icons render on the server; CSS picks one, so there's no hydration mismatch
  return (
    <IconButton
      variant="solid"
      colorPalette="secondary"
      aria-label={label}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Box as="span" display={{ base: 'inline-flex', _dark: 'none' }}>
        <LuMoon />
      </Box>
      <Box as="span" display={{ base: 'none', _dark: 'inline-flex' }}>
        <LuSun />
      </Box>
    </IconButton>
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
}: Omit<NavBarProps, 'home' | 'colorModeLabel'> & {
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
        getAnchorRect: () => ({ x: 0, y: 0, width: document.documentElement.clientWidth, height: 74 }),
      }}
    >
      <Popover.Trigger asChild>
        <Button variant="solid" colorPalette="secondary" fontSize="md">
          {menuLabel}
          <LuMenu />
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            w="100%"
            maxW="none"
            maxH="calc(100dvh - 74px)"
            overflowY="auto"
            borderRadius="0"
            bg="bg"
            color="fg"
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
                      borderRadius="md"
                      _hover={{ bg: 'bg.muted' }}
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
    <Button
      asChild
      variant="ghost"
      w="100%"
      justifyContent="flex-start"
      px={3}
      fontSize="md"
      color="fg"
      fontWeight={active ? 'bold' : 'normal'}
      textDecoration={active ? 'underline' : 'none'}
      _hover={{ bg: 'bg.muted' }}
    >
      <Link href={href} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {children}
      </Link>
    </Button>
  );
}
