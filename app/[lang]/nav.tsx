import { Suspense } from 'react';
import { marketOf, pickLocaleForCountry } from '@/lib/i18n';
import { contactNavItem, navItems, operationItems } from '@/lib/routes';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { NavBar } from './nav-bar';

function NavContent({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <NavBar
      home={{ key: 'nav_home', href: `/${lang}`, label: t(siteText, 'nav_home', lang) }}
      links={navItems
        .filter(({ key }) => key !== contactNavItem.key)
        .map(({ href, key }) => ({ key, href: `/${lang}${href}`, label: t(siteText, key, lang) }))}
      locations={{
        label: t(siteText, 'nav_locations', lang),
        items: operationItems.map(({ country, key }) => ({
          key,
          href: `/${pickLocaleForCountry(country, lang) ?? lang}`,
          label: t(siteText, key, lang),
        })),
      }}
      contact={{
        key: contactNavItem.key,
        href: `/${lang}${contactNavItem.href}`,
        label: t(siteText, contactNavItem.key, lang),
      }}
      menuLabel={t(siteText, 'nav_menu', lang)}
      settings={{
        label: t(siteText, 'nav_settings', lang),
        themeLabel: t(siteText, 'nav_settings_theme', lang),
        lightLabel: t(siteText, 'nav_settings_light', lang),
        darkLabel: t(siteText, 'nav_settings_dark', lang),
        languageLabel: t(siteText, 'nav_settings_language', lang),
        lang,
        // Only the Thailand sites have a language choice; names are shown in their own language
        languages:
          marketOf(lang) === 'TH'
            ? [
                { locale: 'en-th', label: 'English' },
                { locale: 'th-th', label: 'ไทย' },
              ]
            : [],
      }}
    />
  );
}

async function CmsNav({ lang }: { lang: string }) {
  return <NavContent lang={lang} siteText={await getSiteText()} />;
}

export function Nav({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NavContent lang={lang} />}>
      <CmsNav lang={lang} />
    </Suspense>
  );
}
