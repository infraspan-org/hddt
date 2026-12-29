import { Suspense } from 'react';
import { navEntries } from '@/lib/routes';
import { getCountries, type Country } from '@/sanity/lib/queries';
import { toLanguageId } from '@/sanity/env';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';
import { NavBar, type NavEntryData } from './nav-bar';
import { NavSkeleton } from './nav-skeleton';

function NavContent({ lang, siteText, countries = [] }: { lang: string; siteText?: SiteText; countries?: Country[] }) {
  const entries: NavEntryData[] = navEntries.map((entry) => {
    const label = t(siteText, entry.key, lang);
    if (entry.key === 'nav_locations') {
      return {
        key: entry.key,
        label,
        items: countries.map(({ slug, name }) => ({
          key: slug,
          href: `/${lang}/locations/${slug}`,
          label: name?.[toLanguageId(lang)] || name?.en || slug,
        })),
      };
    }
    if (entry.children) {
      return {
        key: entry.key,
        label,
        items: entry.children.map((child) => ({
          key: child.key,
          href: `/${lang}${child.href}`,
          label: t(siteText, child.key, lang),
        })),
      };
    }
    return { key: entry.key, label, href: `/${lang}${entry.href}` };
  });

  return (
    <NavBar
      home={{ key: 'nav_home', href: `/${lang}`, label: t(siteText, 'nav_home', lang) }}
      entries={entries}
      menuLabels={{
        open: t(siteText, 'nav_menu', lang),
        close: t(siteText, 'common_close', lang),
        main: t(siteText, 'nav_main_label', lang),
      }}
      settings={{
        label: t(siteText, 'nav_settings', lang),
        themeLabel: t(siteText, 'nav_settings_theme', lang),
        lightLabel: t(siteText, 'nav_settings_light', lang),
        darkLabel: t(siteText, 'nav_settings_dark', lang),
        systemLabel: t(siteText, 'nav_settings_system', lang),
        languageLabel: t(siteText, 'nav_settings_language', lang),
        closeLabel: t(siteText, 'common_close', lang),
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
    <Suspense fallback={<NavSkeleton />}>
      <CmsNav lang={lang} />
    </Suspense>
  );
}
