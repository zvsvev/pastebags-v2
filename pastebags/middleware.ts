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
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|assets).*)",
  ],
};
