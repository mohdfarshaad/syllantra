import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_COOKIE = "syllantra_access_token";
const LEGACY_EDUOS_ACCESS_COOKIE = "eduos_access_token";
const LEGACY_ACCESS_COOKIE = "cohort_access_token";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];
const DASHBOARD_PREFIXES = ["/org-admin", "/super-admin"];

type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "TEACHER";

function readRoleFromToken(token?: string): Role | null {
  if (!token) return null;

  const payloadSegment = token.split(".")[1];
  if (!payloadSegment) return null;

  try {
    const normalized = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      Math.ceil(normalized.length / 4) * 4,
      "=",
    );
    const payload = JSON.parse(atob(padded)) as { role?: Role };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

function homeForRole(role: Role | null): string {
  return role === "SUPER_ADMIN" ? "/super-admin" : "/org-admin";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token =
    request.cookies.get(ACCESS_COOKIE)?.value ??
    request.cookies.get(LEGACY_EDUOS_ACCESS_COOKIE)?.value ??
    request.cookies.get(LEGACY_ACCESS_COOKIE)?.value;

  const role = readRoleFromToken(token);

  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isDashboardRoute = DASHBOARD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isDashboardRoute && !token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && token) {
    const url = request.nextUrl.clone();
    url.pathname = homeForRole(role);
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (
    token &&
    role === "SUPER_ADMIN" &&
    pathname.startsWith("/org-admin")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/super-admin";
    return NextResponse.redirect(url);
  }

  if (
    token &&
    role !== "SUPER_ADMIN" &&
    pathname.startsWith("/super-admin")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/org-admin";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
