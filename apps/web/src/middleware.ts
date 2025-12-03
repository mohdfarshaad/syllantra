import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/dashboard"];
const LOGIN_ROUTE = "/login";

const AUTH_COOKIE_NAME = "cohort_session_token";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  const sessionToken = request.cookies.get(AUTH_COOKIE_NAME);

  if (isProtectedRoute) {
    if (!sessionToken) {
      const url = request.nextUrl.clone();
      url.pathname = LOGIN_ROUTE;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname === LOGIN_ROUTE && sessionToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Allow all other requests (e.g., public pages, API routes)
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
