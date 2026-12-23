import type { Metadata } from 'next';
import { Provider } from '@/components/ui/provider';
import { LocaleRedirectScreen, NavigationLoadingScreen } from '@/components/loading-screen';
import { ScrollToTop } from '@/components/scroll-to-top';
import { ThaiLanguageRedirect } from '@/components/thai-language-redirect';
import { Suspense } from 'react';
import { fontVariables } from '@/theme/fonts';
import { notFound } from 'next/navigation';
import { hasLocale, locales } from '@/lib/i18n';
import { siteDefaults } from '@/lib/metadata';
import { SITE_ORIGIN } from '@/lib/routes';
import { LocationBarWithText } from './location-bar';
import { Footer } from './footer';
import { Nav } from './nav';
import '../globals.css';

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

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body>
        <ThaiLanguageRedirect lang={lang} />
        <Provider>
          {/* Reads the pathname, which isn't known while prerendering */}
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <LocaleRedirectScreen />
          <NavigationLoadingScreen lang={lang} />
          <Nav lang={lang} />
          {children}
          <Footer lang={lang} />
          <LocationBarWithText lang={lang} />
        </Provider>
      </body>
    </html>
  );
}
