import { NextResponse, type NextRequest } from 'next/server';
import { mapLegacyPath } from '@/lib/routes';
import { detectLocale, hasLocale, legacyDomains, localeCookie, retiredLocales } from '@/lib/i18n';

const CANONICAL_ORIGIN = 'https://hddt.co';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0];

  const legacy = legacyDomains[host];
  if (legacy) {
    const { path, keepQuery } = mapLegacyPath(pathname);
    return NextResponse.redirect(new URL(`/${legacy}${path}${keepQuery ? search : ''}`, CANONICAL_ORIGIN), 308);
  }

  const [first, ...rest] = pathname.split('/').filter(Boolean);
  const lowered = first?.toLowerCase();

  // Old per-country prefixes (/en-au, /th-th, ...) and mixed-case links go to the language URL
  if (lowered && (lowered in retiredLocales || (lowered !== first && hasLocale(lowered)))) {
    const locale = hasLocale(lowered) ? lowered : retiredLocales[lowered];
    const url = request.nextUrl.clone();
    url.pathname = `/${[locale, ...rest].join('/')}`;
    return NextResponse.redirect(url, 308);
  }

  if (first && hasLocale(first)) {
    const response = NextResponse.next();
    if (request.cookies.get(localeCookie)?.value !== first) {
      response.cookies.set(localeCookie, first, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    }
    return response;
  }

  const locale = detectLocale({
    cookie: request.cookies.get(localeCookie)?.value,
    acceptLanguage: request.headers.get('accept-language'),
  });
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, the CMS studio and any path with a file extension
  matcher: ['/((?!api|studio|_next|.*\\..*).*)'],
};
