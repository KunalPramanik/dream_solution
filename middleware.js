import { NextResponse } from "next/server.js";

const GUESSABLE_PORTAL_PATHS = ["/portal", "/admin", "/login", "/dashboard", "/staff", "/console", "/internal"];

function buildCsp(nonce) {
  const isProd = process.env.NODE_ENV === "production";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${isProd ? "" : "'unsafe-eval' 'unsafe-inline' "}https://checkout.razorpay.com`.replace(
      /\s+/g,
      " "
    ),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https://api.stripe.com https://checkout.stripe.com https://lumberjack.razorpay.com https://api.razorpay.com",
    "frame-src 'self' https://api.razorpay.com https://checkout.stripe.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

function applySecurityHeaders(response, nonce) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  response.headers.set("Content-Security-Policy", buildCsp(nonce));
  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return response;
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const portalBasePath = process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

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
    requestHeaders.set("x-nonce", nonce);

    const response = NextResponse.rewrite(targetUrl, {
      request: {
        headers: requestHeaders,
      },
    });

    // Master Prompt §7: Mandatory security & crawler rejection headers
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return applySecurityHeaders(response, nonce);
  }

  // 3. Language-prefixed public routes (/bn/... and /hi/...)
  const langMatch = pathname.match(/^\/(bn|hi)(\/.*)?$/);
  if (langMatch) {
    const langCode = langMatch[1];
    const restPath = langMatch[2] || "/";
    const targetUrl = new URL(restPath + request.nextUrl.search, request.url);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-ds-lang", langCode);
    requestHeaders.set("x-nonce", nonce);

    const response = NextResponse.rewrite(targetUrl, {
      request: { headers: requestHeaders },
    });
    response.headers.set("Content-Language", langCode);
    return applySecurityHeaders(response, nonce);
  }

  // 4. Standard public response with security headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  return applySecurityHeaders(response, nonce);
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
