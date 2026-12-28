import { Provider } from '@/components/ui/provider';
import { ScrollToTop } from '@/components/layout/scroll-to-top';
import { ScrollReveal } from '@/components/layout/scroll-reveal';
import { Suspense } from 'react';
import { fontVariables } from '@/theme/fonts';
import { defaultLocale } from '@/lib/i18n';
import '../globals.css';

// Shared by every language, so switching language is a client-side navigation that keeps the page shell,
// theme and styles in place. The language itself is set on <html> by components/layout/html-lang.tsx.
export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={defaultLocale} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Provider>
          {/* Reads the pathname, which isn't known while prerendering */}
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <ScrollReveal />
          {children}
        </Provider>
      </body>
    </html>
  );
}
