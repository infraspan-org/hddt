import { Suspense } from 'react';
import { contactNavItem, navItems } from '@/lib/routes';
import { getCountries, type Country } from '@/sanity/lib/queries';
import { toLanguageId } from '@/sanity/env';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { NavBar } from './nav-bar';

function NavContent({ lang, siteText, countries = [] }: { lang: string; siteText?: SiteText; countries?: Country[] }) {
  return (
    <NavBar
      home={{ key: 'nav_home', href: `/${lang}`, label: t(siteText, 'nav_home', lang) }}
      links={navItems
        .filter(({ key }) => key !== contactNavItem.key)
        .map(({ href, key }) => ({ key, href: `/${lang}${href}`, label: t(siteText, key, lang) }))}
      locations={{
        label: t(siteText, 'nav_locations', lang),
        items: countries.map(({ slug, name }) => ({
          key: slug,
          href: `/${lang}/locations/${slug}`,
          label: name?.[toLanguageId(lang)] || name?.en || slug,
        })),
      }}
      contact={{
        key: contactNavItem.key,
        href: `/${lang}${contactNavItem.href}`,
        label: t(siteText, contactNavItem.key, lang),
      }}
      settings={{
        label: t(siteText, 'nav_settings', lang),
        themeLabel: t(siteText, 'nav_settings_theme', lang),
        lightLabel: t(siteText, 'nav_settings_light', lang),
        darkLabel: t(siteText, 'nav_settings_dark', lang),
        languageLabel: t(siteText, 'nav_settings_language', lang),
        lang,
        languages: [
          { locale: 'en', label: 'English' },
          { locale: 'th', label: 'ไทย' },
        ],
      }}
    />
  );
}

async function CmsNav({ lang }: { lang: string }) {
  const [siteText, countries] = await Promise.all([getSiteText(), getCountries()]);
  return <NavContent lang={lang} siteText={siteText} countries={countries} />;
}

export function Nav({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NavContent lang={lang} />}>
      <CmsNav lang={lang} />
    </Suspense>
  );
}
