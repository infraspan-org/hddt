'use client';

import { Box, Button, Container, Flex, HStack, IconButton, Menu, Portal } from '@chakra-ui/react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { LuMonitor, LuMoon, LuPhone, LuSun } from 'react-icons/lu';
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
  lightLabel: string;
  darkLabel: string;
  systemLabel: string;
};

const NAV_HEIGHT = '20';
const CONTACT_KEY = 'nav_contact_us';

export function NavBar({ home, entries, menuLabels, settings }: NavBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const contact = entries.find((entry) => entry.key === CONTACT_KEY);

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
              <MobileMenu open={mobileOpen} setOpen={setMobileOpen} home={home} entries={entries} labels={menuLabels} />
              <ThemeMenu settings={settings} />
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Box h={NAV_HEIGHT} aria-hidden />
    </>
  );
}

const subscribe = () => () => {};

function ThemeMenu({
  settings,
}: {
  settings: Pick<SettingsData, 'label' | 'lightLabel' | 'darkLabel' | 'systemLabel'>;
}) {
  // The saved choice ('light', 'dark' or 'system'); only known on the client
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const options = [
    { value: 'light', label: settings.lightLabel, icon: <LuSun /> },
    { value: 'dark', label: settings.darkLabel, icon: <LuMoon /> },
    { value: 'system', label: settings.systemLabel, icon: <LuMonitor /> },
  ];
  const active = (mounted && options.find((option) => option.value === theme)) || options[2];

  return (
    <Menu.Root onSelect={({ value }) => setTheme(value)}>
      <Menu.Trigger asChild>
        <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label={settings.label}>
          {active.icon}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            {options.map(({ value, label, icon }) => (
              <Menu.Item key={value} value={value}>
                {icon}
                {label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
