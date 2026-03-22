import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";

  // Support degen.pastebags.com or degen.localhost:xxxx for local development
  const isDexSubdomain = hostname.startsWith("degen.pastebags.com") || hostname.startsWith("degen.localhost");

  if (isDexSubdomain) {
    if (url.pathname === "/") {
      return NextResponse.rewrite(new URL("/ca", req.url));
    }
    
    // Ignore static files, API routes, and predefined roots
    if (
      !url.pathname.startsWith("/api") &&
      !url.pathname.startsWith("/_next") &&
      !url.pathname.startsWith("/token") &&
      url.pathname !== "/ca"
    ) {
      // Rewrite /AbCdEf to /token/AbCdEf
      return NextResponse.rewrite(new URL(`/token${url.pathname}`, req.url));
    }
    return NextResponse.next();
  }

  // Support win.pastebags.com or win.localhost:xxxx for local development
  const isWinSubdomain = hostname.startsWith("win.pastebags.com") || hostname.startsWith("win.localhost");

  if (isWinSubdomain) {
    // Rewrite / to /win
    if (url.pathname === "/") {
      return NextResponse.rewrite(new URL("/win", req.url));
    }
    
    // Rewrite /admin to /win/admin
    if (url.pathname === "/admin") {
      return NextResponse.rewrite(new URL("/win/admin", req.url));
    }

    // Ignore static files, API routes, and predefined roots
    if (
      !url.pathname.startsWith("/api") &&
      !url.pathname.startsWith("/_next") &&
      !url.pathname.startsWith("/win")
    ) {
      // Optional: Rewrite anything else to /win/...
      return NextResponse.rewrite(new URL(`/win${url.pathname}`, req.url));
    }
    return NextResponse.next();
  }

  // Support tools.pastebags.com or tools.localhost:xxxx
  const isToolsSubdomain = hostname.startsWith("tools.pastebags.com") || hostname.startsWith("tools.localhost");

  if (isToolsSubdomain) {
    if (url.pathname === "/") {
      return NextResponse.rewrite(new URL("/tools", req.url));
    }
    
    if (
      !url.pathname.startsWith("/api") &&
      !url.pathname.startsWith("/_next") &&
      !url.pathname.startsWith("/tools")
    ) {
      return NextResponse.rewrite(new URL(`/tools${url.pathname}`, req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|logo.png|assets).*)",
  ],
};
