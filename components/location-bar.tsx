'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ActionBar, Button, NativeSelect, Portal, Text } from '@chakra-ui/react';
import { geoCookie, hasLocale, legacyFlag, marketOf, pickLocaleForCountry, type Locale } from '@/lib/i18n';
import { fill } from '@/lib/template';
import { navigateInSavedLanguage } from './thai-language-redirect';

const STORAGE_KEY = 'hddt:preferred-locale';
// Per tab: the site the visitor last dismissed the bar on
const DISMISSED_KEY = 'hddt:bar-dismissed-for';

export type LocationBarText = {
  currentSite: string;
  detected: string;
  proceed: string;
  go: string;
  selectLabel: string;
  dismiss: string;
};

type Banner = { kind: 'detected'; target: Locale; country: string } | { kind: 'manual' };

function getSavedLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && hasLocale(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Storage unavailable (private mode); the preference simply isn't remembered
  }
}

function getDetectedCountry() {
  const match = document.cookie.match(new RegExp('(?:^|; )' + geoCookie + '=([A-Z]{2})'));
  return match ? match[1] : null;
}

export type LocationBarCountry = 'AU' | 'TH' | 'GY';

const supportedCountries: string[] = ['AU', 'TH', 'GY'];

export function LocationBar({
  lang,
  text,
  countries,
}: {
  lang: Locale;
  text: LocationBarText;
  countries: Record<LocationBarCountry, string>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [selected, setSelected] = useState(marketOf(lang));
  const site = countries[marketOf(lang) as LocationBarCountry];

  const goTo = (locale: Locale) => {
    saveLocale(locale);
    try {
      sessionStorage.setItem(DISMISSED_KEY, locale);
    } catch {
      // The bar may reappear on the next page
    }
    setBanner(null);
    if (locale === lang) return;
    const rest = pathname.split('/').slice(2).join('/');
    navigateInSavedLanguage(router, `/${locale}${rest ? `/${rest}` : ''}`);
  };

  const goToCountry = (country: string) =>
    goTo(marketOf(lang) === country ? lang : (pickLocaleForCountry(country, navigator.languages.join(',')) ?? lang));

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has(legacyFlag)) {
      // Arrived from hddthailand.com: Thailand is their choice, wherever they are
      url.searchParams.delete(legacyFlag);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      saveLocale(lang);
      try {
        sessionStorage.setItem(DISMISSED_KEY, lang);
      } catch {
        // The bar may show on the next page
      }
      return;
    }
    const saved = getSavedLocale();
    // Visiting another site by any route (nav, footer, a link) makes it the preferred one
    if (saved && saved !== lang) saveLocale(lang);
    if (sessionStorage.getItem(DISMISSED_KEY) === lang) return;

    const country = getDetectedCountry();
    const firstVisit = !saved;
    // Whatever happens below, the visitor has now been through the first-visit flow
    if (firstVisit) saveLocale(lang);

    // Deferred so the bar state isn't set synchronously inside the effect
    const timer = setTimeout(() => {
      if (!country || !supportedCountries.includes(country)) {
        // Outside AU/TH/GY (or unknown): stay on the site they opened and let them pick one
        if (firstVisit) setBanner({ kind: 'manual' });
        return;
      }
      if (marketOf(lang) === country) return;
      const target = pickLocaleForCountry(country, navigator.languages.join(','));
      setBanner(target ? { kind: 'detected', target, country } : null);
    });
    return () => clearTimeout(timer);
  }, [lang, pathname]);

  return (
    <ActionBar.Root
      open={banner !== null}
      closeOnInteractOutside={false}
      onOpenChange={(e) => {
        if (!e.open) goTo(lang);
      }}
    >
      <Portal>
        <ActionBar.Positioner zIndex="banner" px="4">
          <ActionBar.Content gap="3" flexWrap="wrap" justifyContent="center" maxW="full" boxShadow="sm">
            {banner?.kind === 'detected' ? (
              <>
                <Text textStyle="sm">
                  {fill(text.detected, { site, country: countries[banner.country as LocationBarCountry] })}
                </Text>
                <Button size="sm" onClick={() => goTo(banner.target)}>
                  {fill(text.proceed, { country: countries[banner.country as LocationBarCountry] })}
                </Button>
              </>
            ) : (
              <>
                <Text textStyle="sm">{fill(text.currentSite, { site })}</Text>
                <NativeSelect.Root size="sm" width="auto">
                  <NativeSelect.Field
                    aria-label={text.selectLabel}
                    value={selected}
                    onChange={(e) => setSelected(e.target.value)}
                  >
                    {Object.entries(countries).map(([code, name]) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button size="sm" onClick={() => goToCountry(selected)}>
                  {text.go}
                </Button>
              </>
            )}
            <ActionBar.CloseTrigger asChild>
              <Button size="sm" variant="ghost" colorPalette="secondary">
                {text.dismiss}
              </Button>
            </ActionBar.CloseTrigger>
          </ActionBar.Content>
        </ActionBar.Positioner>
      </Portal>
    </ActionBar.Root>
  );
}
