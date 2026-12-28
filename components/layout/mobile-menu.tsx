'use client';

import { Box, Button, Drawer, Flex, IconButton, Portal, Separator, Stack } from '@chakra-ui/react';
import Link from 'next/link';
import { useState } from 'react';
import {
  LuArrowLeft,
  LuBriefcase,
  LuChevronRight,
  LuHardHat,
  LuHouse,
  LuMapPin,
  LuMenu,
  LuNewspaper,
  LuPhone,
  LuTruck,
  LuUser,
  LuWrench,
  LuX,
} from 'react-icons/lu';
import type { MenuLabels, NavEntryData, NavLinkData } from './nav-bar';

const NAV_HEIGHT = '20';
const SLIDE = '0.3s ease';

const entryIcons: Record<string, React.ReactNode> = {
  nav_locations: <LuMapPin />,
  nav_capabilities: <LuWrench />,
  nav_projects: <LuHardHat />,
  nav_fleet: <LuTruck />,
  nav_careers: <LuBriefcase />,
  nav_about_us: <LuUser />,
  nav_news: <LuNewspaper />,
  nav_contact_us: <LuPhone />,
};

const menuButtonProps = {
  variant: 'ghost',
  size: 'lg',
  w: 'full',
  justifyContent: 'flex-start',
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'fg',
} as const;

// From `md` up, with a mouse, the sub menu follows the pointer instead of waiting for a click
const hoverMenu = () => window.matchMedia('(min-width: 48em) and (hover: hover)').matches;
const hoverOpens = (e: React.PointerEvent) => e.pointerType === 'mouse' && hoverMenu();

// Below `md` a dropdown slides to its own panel with a back button. From `md` up its items open inline under a divider.
export function MobileMenu({
  home,
  entries,
  contact,
  labels,
  open,
  setOpen,
}: {
  home: NavLinkData;
  entries: NavEntryData[];
  contact?: NavEntryData;
  labels: MenuLabels;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const [panel, setPanel] = useState<string | null>(null);
  const active = entries.find((entry) => entry.key === panel);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) setPanel(null);
  };
  const close = () => changeOpen(false);

  return (
    <Drawer.Root open={open} onOpenChange={(e) => changeOpen(e.open)} size="full" placement="bottom">
      <Drawer.Trigger asChild>
        <Button
          variant="ghost"
          colorPalette="secondary"
          borderRadius="full"
          aria-label={labels.open}
          px={{ base: 0, md: 3 }}
        >
          <LuMenu />
          <Box as="span" display={{ base: 'none', md: 'inline' }}>
            {labels.open}
          </Box>
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content>
            <Drawer.Header justifyContent="flex-end" px={5} h={NAV_HEIGHT} flexShrink={0}>
              <Drawer.CloseTrigger asChild position="static">
                <IconButton variant="ghost" colorPalette="secondary" borderRadius="full" aria-label={labels.close}>
                  <LuX />
                </IconButton>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body px={0} pt={3} pb={6} overflowX="hidden">
              <Flex
                w={{ base: '200%', md: 'full' }}
                justifyContent={{ md: 'center' }}
                onPointerLeave={(e) => hoverOpens(e) && setPanel(null)}
                transform={{ base: panel ? 'translateX(-50%)' : 'none', md: 'none' }}
                transition={{ base: `transform ${SLIDE}`, md: 'none' }}
                _motionReduce={{ transition: 'none' }}
              >
                <Stack
                  as="nav"
                  aria-label={labels.main}
                  gap={3}
                  px={5}
                  w={{ base: '50%', md: 'min(20rem, 50%)' }}
                  flexShrink={0}
                  visibility={{ base: panel ? 'hidden' : 'visible', md: 'visible' }}
                  transition={{ base: panel ? `visibility 0s ${SLIDE}` : 'none', md: 'none' }}
                >
                  <Button asChild {...menuButtonProps} onPointerEnter={(e) => hoverOpens(e) && setPanel(null)}>
                    <Link href={home.href} onClick={close}>
                      <LuHouse />
                      {home.label}
                    </Link>
                  </Button>
                  {entries.map((entry) => {
                    if (!entry.items) {
                      return (
                        <Button
                          key={entry.key}
                          asChild
                          {...menuButtonProps}
                          onPointerEnter={(e) => hoverOpens(e) && setPanel(null)}
                        >
                          <Link href={entry.href ?? '#'} onClick={close}>
                            {entryIcons[entry.key]}
                            {entry.label}
                          </Link>
                        </Button>
                      );
                    }
                    const expanded = panel === entry.key;
                    return (
                      <Button
                        key={entry.key}
                        {...menuButtonProps}
                        aria-expanded={expanded}
                        bg={expanded ? 'bg.muted' : undefined}
                        onPointerEnter={(e) => hoverOpens(e) && setPanel(entry.key)}
                        onClick={() => setPanel(expanded && !hoverMenu() ? null : entry.key)}
                      >
                        {entryIcons[entry.key]}
                        {entry.label}
                        <Box as="span" ml="auto" display="flex">
                          <LuChevronRight />
                        </Box>
                      </Button>
                    );
                  })}
                </Stack>
                <Separator
                  orientation="vertical"
                  display={{ base: 'none', md: 'block' }}
                  h="auto"
                  alignSelf="stretch"
                  visibility={panel ? 'visible' : 'hidden'}
                />
                <Stack
                  aria-label={active?.label}
                  gap={1}
                  px={5}
                  w={{ base: '50%', md: 'min(20rem, 50%)' }}
                  flexShrink={0}
                  display="flex"
                  visibility={panel ? 'visible' : 'hidden'}
                  transition={panel ? 'none' : `visibility 0s ${SLIDE}`}
                >
                  <Button {...menuButtonProps} display={{ md: 'none' }} onClick={() => setPanel(null)}>
                    <LuArrowLeft />
                    {active?.label}
                  </Button>
                  <Separator my={2} display={{ md: 'none' }} />
                  {active?.items?.map((item) => (
                    <SubLink key={item.key} item={item} onClick={close} />
                  ))}
                </Stack>
              </Flex>
            </Drawer.Body>
            {contact && (
              <Drawer.Footer display={{ base: 'flex', md: 'none' }} px={5} pb={6}>
                <Button asChild size="lg" colorPalette="secondary" w="full">
                  <Link href={contact.href ?? '#'} onClick={close}>
                    <LuPhone />
                    {contact.label}
                  </Link>
                </Button>
              </Drawer.Footer>
            )}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}

function SubLink({ item, onClick }: { item: NavLinkData; onClick: () => void }) {
  return (
    <Button asChild {...menuButtonProps}>
      <Link href={item.href} onClick={onClick}>
        {item.label}
      </Link>
    </Button>
  );
}
