import { Suspense } from 'react';
import { pickLocaleForCountry } from '@/lib/i18n';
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
      colorModeLabel={t(siteText, 'nav_toggle_color_mode', lang)}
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
