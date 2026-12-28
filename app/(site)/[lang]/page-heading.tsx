import { Suspense } from 'react';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';

type Props = { params: Promise<{ lang: string }>; textKey: SiteTextKey };

async function CmsHeading({ params, textKey }: Props) {
  const { lang } = await params;
  return <h1>{t(await getSiteText(), textKey, lang)}</h1>;
}

// Page title from Site Texts in Sanity
export function PageHeading(props: Props) {
  return (
    <Suspense fallback={<h1>{props.textKey}</h1>}>
      <CmsHeading {...props} />
    </Suspense>
  );
}
