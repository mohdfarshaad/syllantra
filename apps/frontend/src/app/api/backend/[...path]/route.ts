import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Same-origin bridge for features that still use the typed client API
 * (`src/lib/api/http.ts`).
 *
 * Authentication moved to Server Actions, so the browser no longer talks to
 * the NestJS origin directly. This handler forwards the request with the
 * httpOnly cookies and copies rotated auth cookies back to the browser.
 *
 * It is intentionally narrow: only the two Syllantra auth cookies are relayed and
 * every path segment is validated. Remove it once every module has been
 * migrated to Server Actions.
 */

const RAW_API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api/v1";

const API_URL = RAW_API_URL.replace(/\/+$/, "");

const ACCESS_COOKIE = "syllantra_access_token";
const REFRESH_COOKIE = "syllantra_refresh_token";
const VALID_SEGMENT = /^[A-Za-z0-9._~-]+$/;

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

function normalizeCookie(raw: string): string | null {
  const [pair, ...attributes] = raw.split(";");
  const separator = pair.indexOf("=");

  if (separator <= 0) return null;

  const name = pair.slice(0, separator).trim();
  const value = pair.slice(separator + 1).trim();

  if (name !== ACCESS_COOKIE && name !== REFRESH_COOKIE) return null;

  let maxAge: string | null = null;
  let expires: string | null = null;

  for (const attribute of attributes) {
    const index = attribute.indexOf("=");
    const key = (index === -1 ? attribute : attribute.slice(0, index))
      .trim()
      .toLowerCase();
    const attributeValue =
      index === -1 ? "" : attribute.slice(index + 1).trim();

    if (key === "max-age") maxAge = attributeValue;
    if (key === "expires") expires = attributeValue;
  }

  const parts = [`${name}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax"];

  if (process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }

  if (maxAge) {
    parts.push(`Max-Age=${maxAge}`);
  } else if (expires) {
    parts.push(`Expires=${expires}`);
  }

  return parts.join("; ");
}

async function handle(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;

  if (
    !path?.length ||
    path.some((segment) => !VALID_SEGMENT.test(segment)) ||
    path.includes("..")
  ) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const headers = new Headers();
  const accept = request.headers.get("accept");
  const contentType = request.headers.get("content-type");
  const cookie = request.headers.get("cookie");

  headers.set("accept", accept ?? "application/json");
  if (contentType) headers.set("content-type", contentType);
  if (cookie) headers.set("cookie", cookie);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  let upstream: Response;

  try {
    upstream = await fetch(
      `${API_URL}/${path.join("/")}${request.nextUrl.search}`,
      {
        method: request.method,
        headers,
        body: hasBody ? await request.arrayBuffer() : undefined,
        cache: "no-store",
        redirect: "manual",
      },
    );
  } catch {
    return NextResponse.json(
      {
        message:
          "The Syllantra API is unreachable. Start the backend service and try again.",
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");

  if (upstreamType) responseHeaders.set("content-type", upstreamType);
  responseHeaders.set("cache-control", "no-store");

  const cookieHeaders = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const rawCookies =
    typeof cookieHeaders.getSetCookie === "function"
      ? cookieHeaders.getSetCookie()
      : [];

  for (const raw of rawCookies) {
    const rewritten = normalizeCookie(raw);
    if (rewritten) responseHeaders.append("set-cookie", rewritten);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}

export async function HEAD(request: NextRequest, context: RouteContext) {
  return handle(request, context);
}
