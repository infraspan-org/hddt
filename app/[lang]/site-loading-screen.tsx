import { Suspense } from 'react';
import { LoadingScreen, LoadingScreenDone } from '@/components/loading-screen';
import { getSiteText } from '@/sanity/lib/siteText';

// Shares the cached site text fetch, so it resolves together with the nav, footer and headings
async function SiteTextLoaded() {
  await getSiteText();
  return <LoadingScreenDone />;
}

// Covers the page while the site text loads, so the text keys in the Suspense fallbacks are never seen
export function SiteLoadingScreen() {
  return (
    <LoadingScreen>
      <Suspense>
        <SiteTextLoaded />
      </Suspense>
    </LoadingScreen>
  );
}
