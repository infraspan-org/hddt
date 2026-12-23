'use client';

import { Box, Button, CloseButton, Dialog, Flex, Link as ChakraLink, Portal } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { LuEye } from 'react-icons/lu';
import { navigateInSavedLanguage, ownNavigationAttribute } from '@/components/thai-language-redirect';
import { fill } from '@/lib/template';
import { countryLinksLayout } from './news-meta';

type CountryLink = { market: string; href: string; label: string; country: string };

type Props = {
  links: CountryLink[];
  labels: { title: string; description: string; cancel: string; confirm: string };
};

// Another country's news is another country's site, so the visitor confirms before leaving
export function CountryNewsLinks({ links, labels }: Props) {
  const [target, setTarget] = useState<CountryLink | null>(null);
  const [leaving, setLeaving] = useState(false);

  // Coming back from the browser's back/forward cache: don't leave the dialog open and loading
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setLeaving(false);
      setTarget(null);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  return (
    <>
      <Flex {...countryLinksLayout}>
        {links.map((link) => (
          <Box key={link.market}>
            {/* A real link, so it still works as one for crawlers and opening in a new tab */}
            <ChakraLink
              href={link.href}
              {...{ [ownNavigationAttribute]: '' }}
              fontWeight="bold"
              color="secondary.fg"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                setTarget(link);
              }}
            >
              {link.label}
              <LuEye aria-hidden />
            </ChakraLink>
          </Box>
        ))}
      </Flex>
      <Dialog.Root
        open={target !== null}
        onOpenChange={(details) => !details.open && !leaving && setTarget(null)}
        placement="center"
        role="alertdialog"
      >
        <Portal>
          <Dialog.Backdrop />
          {/* Keeps a gap at the sides on small screens, so the dialog's rounded corners stay visible */}
          <Dialog.Positioner px="4">
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>{labels.title}</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>{fill(labels.description, { country: target?.country ?? '' })}</Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline" disabled={leaving}>
                    {labels.cancel}
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  colorPalette="secondary"
                  loading={leaving}
                  onClick={() => {
                    if (!target) return;
                    setLeaving(true);
                    // A full page load like every move to another locale, in the visitor's saved Thailand language
                    navigateInSavedLanguage(target.href);
                  }}
                >
                  {labels.confirm}
                </Button>
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild disabled={leaving}>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
