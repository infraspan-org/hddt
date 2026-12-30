import { Suspense } from 'react';
import { locales } from '@/lib/i18n';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { ErrorPage } from './error-page';

async function Content() {
  const siteText = await getSiteText();
  const copy = Object.fromEntries(
    locales.map((lang) => [
      lang,
      { title: t(siteText, 'error_404_title', lang), button: t(siteText, 'error_home_button', lang) },
    ])
  );
  return <ErrorPage code="404" copy={copy} />;
}

// The 404 page, with the text for every language so the client can pick the one in the URL
export function NotFoundPage() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}
