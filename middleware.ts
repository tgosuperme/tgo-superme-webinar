import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import {
  ATTR_COOKIE,
  ATTR_TTL_SECONDS,
  mergeAttribution,
  parseAttributionFromUrl,
  readAttrCookie,
} from '@/lib/attribution-edge';

/* Edge attribution capture, on the first request and before any JavaScript
   runs, so in-app-browser visits that leave before hydration (or block
   localStorage) still carry their campaign to checkout. */
export function middleware(req: NextRequest) {
  const res = NextResponse.next();

  try {
    const live = parseAttributionFromUrl(req.nextUrl.search);
    const stored = readAttrCookie(req.cookies.get(ATTR_COOKIE)?.value);

    const { attr, changed } = mergeAttribution(stored, {
      live,
      landingUrl: req.nextUrl.href,
      referrer: req.headers.get('referer') ?? '',
    });

    if (changed) {
      /* Raw JSON: Next encodes once on the way out. Readable by the browser on
         purpose (lib/attribution.ts fallback); it holds no secret. */
      res.cookies.set(ATTR_COOKIE, JSON.stringify(attr), {
        path: '/',
        maxAge: ATTR_TTL_SECONDS,
        sameSite: 'lax',
        httpOnly: false,
        secure: req.nextUrl.protocol === 'https:',
      });
    }
  } catch {
    /* never block a page render over attribution */
  }

  return res;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
