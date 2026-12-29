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
  Select,
  Stack,
  createListCollection,
  useSelectContext,
} from '@chakra-ui/react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { LuGlobe, LuMonitor, LuMoon, LuPhone, LuSun, LuX } from 'react-icons/lu';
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
  systemLabel: string;
  languageLabel: string;
  closeLabel: string;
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
                entries={entries}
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

type SettingOption = { value: string; label: string; icon: React.ReactNode };

// Shows the chosen option's icon next to its label in the closed dropdown
function SettingValue() {
  const select = useSelectContext();
  const [item] = select.selectedItems as SettingOption[];
  return (
    <Select.ValueText>
      {item && (
        <HStack gap="2">
          <Icon color="fg.muted">{item.icon}</Icon>
          {item.label}
        </HStack>
      )}
    </Select.ValueText>
  );
}

function SettingSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SettingOption[];
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const collection = useMemo(() => createListCollection({ items: options }), [options]);
  return (
    <Select.Root
      collection={collection}
      size="sm"
      colorPalette="secondary"
      value={value ? [value] : []}
      onValueChange={(e) => e.value[0] && e.value[0] !== value && onChange(e.value[0])}
      // Stays inside the popover (no portal), so picking an option isn't an outside click that closes it
      positioning={{ sameWidth: true }}
    >
      <Select.HiddenSelect />
      <Select.Label>{label}</Select.Label>
      <Select.Control>
        <Select.Trigger>
          <SettingValue />
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Select.Positioner>
        <Select.Content>
          {options.map((option) => (
            <Select.Item key={option.value} item={option}>
              <HStack gap="2">
                <Icon color="fg.muted">{option.icon}</Icon>
                {option.label}
              </HStack>
              <Select.ItemIndicator />
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Positioner>
    </Select.Root>
  );
}

// Language code in a small box, used as the language's icon (flags stand for countries, not languages)
function LanguageCode({ locale }: { locale: string }) {
  return (
    <Box as="span" fontSize="2xs" fontWeight="bold" lineHeight="1" borderWidth="1px" rounded="sm" px="1" py="0.5">
      {locale.toUpperCase()}
    </Box>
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
  // The saved choice ('light', 'dark' or 'system'), not the resolved colour, so "System" shows as System
  const { theme, setTheme } = useTheme();
  const { label, themeLabel, lightLabel, darkLabel, systemLabel, languageLabel, closeLabel, lang, languages } =
    settings;
  const themes = useMemo(
    () => [
      { value: 'light', label: lightLabel, icon: <LuSun /> },
      { value: 'dark', label: darkLabel, icon: <LuMoon /> },
      { value: 'system', label: systemLabel, icon: <LuMonitor /> },
    ],
    [lightLabel, darkLabel, systemLabel]
  );
  const languageOptions = useMemo(
    () => languages.map(({ locale, label }) => ({ value: locale, label, icon: <LanguageCode locale={locale} /> })),
    [languages]
  );

  const pathFor = (locale: string) => {
    const rest = pathname.split('/').slice(2).join('/');
    return `/${locale}${rest ? `/${rest}` : ''}`;
  };

  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      positioning={{ placement: 'bottom-end' }}
    >
      <Popover.Trigger asChild>
        <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label={label}>
          <LuGlobe />
        </IconButton>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="72">
            <Popover.Body>
              <Stack gap={5}>
                <SettingSelect
                  label={languageLabel}
                  options={languageOptions}
                  value={lang}
                  onChange={(locale) => {
                    setOpen(false);
                    router.push(pathFor(locale));
                  }}
                />
                <SettingSelect label={themeLabel} options={themes} value={theme} onChange={setTheme} />
              </Stack>
            </Popover.Body>
            <Popover.Footer pt="0">
              <Popover.CloseTrigger asChild aria-label={closeLabel}>
                <Button size="xs" colorPalette="secondary">
                  <LuX />
                  {closeLabel}
                </Button>
              </Popover.CloseTrigger>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
