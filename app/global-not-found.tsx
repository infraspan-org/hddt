import type { Metadata } from 'next';
import { Provider } from '@/components/ui/provider';
import { NotFoundPage } from '@/components/layout/not-found-page';
import { fontVariables } from '@/theme/fonts';
import { defaultLocale } from '@/lib/i18n';
import './globals.css';

export const metadata: Metadata = { title: 'Page not found', icons: { icon: '/logo.png' } };

// Any URL that matches no route. It bypasses the layouts, so the shell is repeated here.
export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale} className={fontVariables} suppressHydrationWarning>
      <body>
        <Provider>
          <NotFoundPage />
        </Provider>
      </body>
    </html>
  );
}
