import { Suspense } from 'react';
import { LocationBar } from '@/components/location-bar';
import type { Locale } from '@/lib/i18n';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';

async function CmsLocationBar({ lang }: { lang: Locale }) {
  const siteText = await getSiteText();
  const text = (key: SiteTextKey) => t(siteText, key, lang);

  return (
    <LocationBar
      lang={lang}
      text={{
        currentSite: text('location_bar_current_site'),
        detected: text('location_bar_detected'),
        proceed: text('location_bar_proceed'),
        go: text('location_bar_go'),
        selectLabel: text('location_bar_select_label'),
        dismiss: text('location_bar_dismiss'),
      }}
      countries={{ AU: text('footer_australia'), TH: text('footer_thailand'), GY: text('footer_guyana') }}
    />
  );
}

// The bar is hidden until the browser decides to show it, so there is nothing to render while the text loads
export function LocationBarWithText({ lang }: { lang: Locale }) {
  return (
    <Suspense fallback={null}>
      <CmsLocationBar lang={lang} />
    </Suspense>
  );
}
