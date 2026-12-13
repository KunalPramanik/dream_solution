import { NextResponse } from "next/server.js";

const GUESSABLE_PORTAL_PATHS = [
  "/portal",
  "/admin",
  "/login",
  "/dashboard",
  "/staff",
  "/console",
  "/internal",
];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const portalBasePath = process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q";

  // 1. Block guessable portal and administrative paths with strict 404.
  // Never trust client-supplied x-ds-portal-internal headers on external requests;
  // Next.js internal rewrite from step 2 sets this header on the rewritten request.
  for (const guessable of GUESSABLE_PORTAL_PATHS) {
    if (pathname === guessable || pathname.startsWith(guessable + "/")) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
  }

  // 2. Secret portal path rewrite to internal portal route
  if (pathname === portalBasePath || pathname.startsWith(portalBasePath + "/")) {
    const subpath = pathname.slice(portalBasePath.length) || "/";
    const targetUrl = new URL(`/portal${subpath === "/" ? "" : subpath}`, request.url);

    // Forward with internal authorization header and noindex headers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-ds-portal-internal", "1");

    const response = NextResponse.rewrite(targetUrl, {
      request: {
        headers: requestHeaders,
      },
    });

    // Master Prompt §7: Mandatory security & crawler rejection headers
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Cache-Control", "no-store, max-age=0");

    return response;
  }

  // 3. Standard public response with security headers
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets (.png, .jpg, .svg, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
