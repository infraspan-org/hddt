import type { Metadata } from 'next';
import { Provider } from '@/components/ui/provider';
import { fontVariables } from '@/theme/fonts';
import { notFound } from 'next/navigation';
import { hasLocale, locales } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/routes';
import { LocationBarWithText } from './location-bar';
import { Footer } from './footer';
import { Nav } from './nav';
import { SiteLoadingScreen } from './site-loading-screen';
import '../globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: 'HDDT International - HDDT International Pty Ltd',
  icons: { icon: '/logo.png' },
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body>
        <Provider>
          {/* Keyed so a client-side language switch shows it again while the new site text loads */}
          <SiteLoadingScreen key={lang} />
          <Nav lang={lang} />
          {children}
          <Footer lang={lang} />
          <LocationBarWithText lang={lang} />
        </Provider>
      </body>
    </html>
  );
}
