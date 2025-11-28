import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const publicRoutes = ["/", "/landing", "/login", "/signup"];
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // If accessing auth pages with valid token, redirect to dashboard
  if (
    (pathname.startsWith("/login") || pathname.startsWith("/signup")) &&
    accessToken
  ) {
    try {
      const user = await verifyUser(accessToken);
      if (user) {
        const redirectPath = getRoleBasedRoute(user.role);
        return NextResponse.redirect(new URL(redirectPath, request.url));
      }
    } catch (error) {
      // Invalid token, continue to login
    }
  }

  // Protected dashboard routes
  if (pathname.startsWith("/dashboard")) {
    if (!accessToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      const user = await verifyUser(accessToken);

      if (!user) {
        const response = NextResponse.redirect(new URL("/login", request.url));
        response.cookies.delete("accessToken");
        response.cookies.delete("refreshToken");
        return response;
      }

      // Role-based access control
      if (
        pathname.startsWith("/dashboard/super-admin") &&
        user.role !== "SUPER_ADMIN"
      ) {
        return NextResponse.redirect(
          new URL("/dashboard/org-admin", request.url)
        );
      }

      if (
        pathname.startsWith("/dashboard/org-admin") &&
        user.role !== "ORG_ADMIN"
      ) {
        return NextResponse.redirect(
          new URL("/dashboard/super-admin", request.url)
        );
      }

      return NextResponse.next();
    } catch (error) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      return response;
    }
  }

  return NextResponse.next();
}

async function verifyUser(token: string) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    return null;
  }
}

function getRoleBasedRoute(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/dashboard/super-admin";
    case "ORG_ADMIN":
      return "/dashboard/org-admin";
    default:
      return "/dashboard";
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
