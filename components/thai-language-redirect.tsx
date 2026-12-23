'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { locales, marketOf, thaiLanguageKey } from '@/lib/i18n';
import { localeRedirectFlag, startNavigationLoading } from './loading-screen';

// Thailand visitors who picked a language in the settings menu get it on every Thailand page, however they arrive,
// without the other language ever showing. Each way of arriving needs its own handling:
// - full page load: the inline script below covers the page before its first paint, then the effect redirects
// - link click on the site: intercepted and sent straight to the saved language
// - back/forward or anything else: the effect redirects on arrival

const thaiLocales: readonly string[] = locales.filter((locale) => marketOf(locale) === 'TH');

// The same path in the saved Thailand language when `path` is a Thailand page in the other one, else null
function savedLanguagePath(path: string): { locale: string; path: string } | null {
  const [, current, ...rest] = path.split('/');
  if (!thaiLocales.includes(current)) return null;
  try {
    const saved = localStorage.getItem(thaiLanguageKey);
    if (!saved || saved === current || !thaiLocales.includes(saved)) return null;
    return { locale: saved, path: ['', saved, ...rest].join('/') };
  } catch {
    return null;
  }
}

// Same check as savedLanguagePath. Shows LocaleRedirectScreen (loading-screen.tsx) until the redirect takes over,
// or some time after the page has loaded in case it never happens.
const script = `(function(){try{
var thai=${JSON.stringify(thaiLocales)},current=location.pathname.split('/')[1],saved=localStorage.getItem(${JSON.stringify(thaiLanguageKey)}),html=document.documentElement;
if(thai.indexOf(current)<0||thai.indexOf(saved)<0||saved===current)return;
window.${localeRedirectFlag}=true;
html.setAttribute('data-locale-redirect','');
window.addEventListener('load',function(){setTimeout(function(){window.${localeRedirectFlag}=false;html.removeAttribute('data-locale-redirect')},10000)});
}catch(e){}})()`;

const noop = () => () => {};

// Goes to `path`, or to the saved Thailand language behind the loading screen
export function navigateInSavedLanguage(router: ReturnType<typeof useRouter>, path: string) {
  const redirect = savedLanguagePath(path);
  if (redirect) startNavigationLoading(redirect.locale, () => router.push(redirect.path));
  else router.push(path);
}

export function ThaiLanguageRedirect({ lang }: { lang: string }) {
  const router = useRouter();
  // The script only matters in the HTML from the server. It's kept while hydrating so the markup matches, and never
  // created by the browser on client-side navigations (React warns about that, and it wouldn't run anyway).
  const serverHtml = useSyncExternalStore(
    noop,
    () => false,
    () => true
  );

  useEffect(() => {
    const redirect = savedLanguagePath(location.pathname);
    if (redirect) {
      startNavigationLoading(redirect.locale, () => router.replace(redirect.path + location.search + location.hash));
    }
  }, [lang, router]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      const redirect = savedLanguagePath(url.pathname);
      if (!redirect) return;
      // Runs before next/link's own handler (capture phase), which skips the click once it's prevented
      event.preventDefault();
      startNavigationLoading(redirect.locale, () => router.push(redirect.path + url.search + url.hash));
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [router]);

  return serverHtml ? <script dangerouslySetInnerHTML={{ __html: script }} /> : null;
}
