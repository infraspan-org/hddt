import Link from 'next/link';
import { Suspense } from 'react';
import { navItems } from '@/lib/routes';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function NavLinks({ lang, siteText }: { lang: string; siteText?: SiteText }) {
  return (
    <nav aria-label="Main">
      <ul style={{ display: 'flex', gap: '1rem', listStyle: 'none', padding: '1rem' }}>
        {navItems.map(({ href, key }) => (
          <li key={key}>
            <Link href={`/${lang}${href}`}>{t(siteText, key, lang)}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

async function CmsNav({ lang }: { lang: string }) {
  return <NavLinks lang={lang} siteText={await getSiteText()} />;
}

export function Nav({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<NavLinks lang={lang} />}>
      <CmsNav lang={lang} />
    </Suspense>
  );
}
