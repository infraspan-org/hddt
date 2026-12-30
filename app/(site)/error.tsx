'use client';

import { ErrorPage } from '@/components/layout/error-page';

// A client component can't read Sanity, and the site texts failing to load is the usual cause of this page,
// so the texts are fixed. No navbar or footer either, for the same reason.
const copy = {
  en: { title: 'Something went wrong on our end', button: 'Back to home' },
};

export default function Error() {
  return <ErrorPage code="500" copy={copy} />;
}
