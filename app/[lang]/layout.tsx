import type { Metadata } from 'next';
import { Provider } from '@/components/ui/provider';
import { fontVariables } from '@/theme/fonts';
import { notFound } from 'next/navigation';
import { hasLocale, locales } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/routes';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';
import { LocationBar } from '@/components/location-bar';
import { Footer } from './footer';
import { Nav } from './nav';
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
  const siteText = await getSiteText();
  const bar = (key: SiteTextKey) => t(siteText, key, lang);

  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body>
        <Provider>
          <Nav lang={lang} />
          {children}
          <Footer lang={lang} />
          <LocationBar
            lang={lang}
            text={{
              currentSite: bar('location_bar_current_site'),
              detected: bar('location_bar_detected'),
              proceed: bar('location_bar_proceed'),
              go: bar('location_bar_go'),
              selectLabel: bar('location_bar_select_label'),
              dismiss: bar('location_bar_dismiss'),
            }}
            countries={{ AU: bar('footer_australia'), TH: bar('footer_thailand'), GY: bar('footer_guyana') }}
          />
        </Provider>
      </body>
    </html>
  );
}
