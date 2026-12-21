import { NextResponse, type NextRequest } from 'next/server';
import { mapLegacyPath } from '@/lib/routes';
import {
  detectLocale,
  geoCookie,
  hasLocale,
  legacyDomains,
  legacyFlag,
  localeCookie,
  pickLocaleForCountry,
} from '@/lib/i18n';

const CANONICAL_ORIGIN = 'https://hddt.co';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0];
  const acceptLanguage = request.headers.get('accept-language');

  const legacy = legacyDomains[host];
  if (legacy) {
    const locale = pickLocaleForCountry(legacy.country, acceptLanguage) ?? 'en-th';
    const { path, keepQuery } = mapLegacyPath(pathname);
    const target = new URL(`/${locale}${path}${keepQuery ? search : ''}`, CANONICAL_ORIGIN);
    // Tells the location bar this visitor chose Thailand, wherever they are (it removes the flag)
    target.searchParams.set(legacyFlag, '1');
    return NextResponse.redirect(target, 308);
  }

  const [first] = pathname.split('/').filter(Boolean);
  // Old mixed-case links such as /en-AU/news go to the lowercase URL
  if (first && first !== first.toLowerCase() && hasLocale(first.toLowerCase())) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(first, first.toLowerCase());
    return NextResponse.redirect(url, 308);
  }
  if (first && hasLocale(first)) {
    const response = NextResponse.next();
    const country = request.headers.get('x-vercel-ip-country');
    if (country && /^[A-Z]{2}$/.test(country) && request.cookies.get(geoCookie)?.value !== country) {
      response.cookies.set(geoCookie, country, { path: '/', maxAge: 60 * 60 * 24, sameSite: 'lax' });
    }
    if (request.cookies.get(localeCookie)?.value !== first) {
      response.cookies.set(localeCookie, first, {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax',
      });
    }
    return response;
  }

  const locale = detectLocale({
    cookie: request.cookies.get(localeCookie)?.value,
    country: request.headers.get('x-vercel-ip-country'),
    acceptLanguage,
  });
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, the CMS studio and any path with a file extension
  matcher: ['/((?!api|studio|_next|.*\\..*).*)'],
};
