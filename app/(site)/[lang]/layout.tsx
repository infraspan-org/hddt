import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { hasLocale, locales } from '@/lib/i18n';
import { siteDefaults } from '@/lib/metadata';
import { SITE_ORIGIN } from '@/lib/routes';
import { Footer, FooterSkeleton } from '@/components/layout/footer';
import { HtmlLang } from '@/components/layout/html-lang';
import { Nav } from '@/components/layout/nav';
import { NavSkeleton } from '@/components/layout/nav-skeleton';

// Defaults for every page; each page sets its own title (the template adds the site name), description,
// hreflang links and share preview through lib/metadata.ts
export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  const { siteName, description } = await siteDefaults(lang);
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: { template: `%s | ${siteName}`, default: siteName },
    description,
    applicationName: siteName,
    icons: { icon: '/logo.png' },
  };
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

async function LocaleShell({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <>
      <HtmlLang lang={lang} />
      <Nav lang={lang} />
      {children}
      <Footer lang={lang} />
    </>
  );
}

// The params of a language that wasn't prerendered are only known at request time, so they're read inside Suspense
export default function LangLayout(props: LayoutProps<'/[lang]'>) {
  return (
    <Suspense
      fallback={
        <>
          <NavSkeleton />
          <FooterSkeleton />
        </>
      }
    >
      <LocaleShell {...props} />
    </Suspense>
  );
}
