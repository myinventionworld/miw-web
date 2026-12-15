import { NextResponse, type NextRequest } from "next/server";
import { i18nRouter } from "next-i18n-router";

import { i18nConfig } from "@/modules/i18n";

/**
 * Locale routing. `middleware` is deprecated in this version of Next, so the
 * i18nexus router runs here instead — the signature is the same, it takes a
 * request and hands back a response.
 *
 * A visitor landing on `/work` is matched against `Accept-Language` and sent to
 * `/en/work`, `/ru/work` or `/cs/work`. A `NEXT_LOCALE` cookie, set only when
 * the reader accepted cookies and switched by hand, takes precedence.
 *
 * An address that already names a language is served in that language. The
 * router would otherwise send it to the cookie's language, so a leftover
 * cookie made every language link lead back to the old language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const prefixed = i18nConfig.locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  return prefixed ? NextResponse.next() : i18nRouter(request, i18nConfig);
}

export const config = {
  // Static assets and the favicon have no locale, and sending `_next/static`
  // through a redirect is how a site ships a page with no CSS — or, for the
  // product recordings in `public/screens`, a video that never loads.
  // robots.txt, sitemap.xml and llms.txt live at the root and only there: a
  // crawler redirected to `/en/robots.txt` finds nothing. `/_vercel` is the
  // analytics script and its beacon.
  matcher:
    "/((?!api|_next/static|_next/image|_vercel|favicon.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|.*\\.svg$|.*\\.png$|.*\\.jpg$|.*\\.webp$|.*\\.mp4$|.*\\.webm$).*)",
};
