'use client';

import { useSyncExternalStore } from 'react';
import { locales, marketOf, thaiLanguageKey } from '@/lib/i18n';
import { localeRedirectFlag } from './loading-screen';

const thaiLocales = locales.filter((locale) => marketOf(locale) === 'TH');

// Runs before the first paint: a Thailand page in a language other than the visitor's saved one is about to be
// redirected by the settings menu (app/[lang]/nav-bar.tsx), so it's covered by LocaleRedirectScreen straight away.
// Uncovered anyway some time after the page has loaded, in case the redirect never happens.
const script = `(function(){try{
var thai=${JSON.stringify(thaiLocales)},current=location.pathname.split('/')[1],saved=localStorage.getItem(${JSON.stringify(thaiLanguageKey)}),html=document.documentElement;
if(thai.indexOf(current)<0||thai.indexOf(saved)<0||saved===current)return;
window.${localeRedirectFlag}=true;
html.setAttribute('data-locale-redirect','');
window.addEventListener('load',function(){setTimeout(function(){window.${localeRedirectFlag}=false;html.removeAttribute('data-locale-redirect')},10000)});
}catch(e){}})()`;

const noop = () => () => {};

// The script only matters in the HTML from the server. It's kept while hydrating so the markup matches, and never
// created by the browser on client-side navigations (React warns about that, and it wouldn't run anyway).
export function LocaleRedirectScript() {
  const serverHtml = useSyncExternalStore(
    noop,
    () => false,
    () => true
  );
  return serverHtml ? <script dangerouslySetInnerHTML={{ __html: script }} /> : null;
}
