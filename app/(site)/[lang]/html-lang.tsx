'use client';

import { useLayoutEffect } from 'react';

// The root layout is shared by all languages, so the <html lang> attribute follows the route language from here
export function HtmlLang({ lang }: { lang: string }) {
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
