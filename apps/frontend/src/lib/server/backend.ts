import { cookies } from "next/headers";
import type { ActionError, ActionErrorCode } from "@/lib/actions/types";

/**
 * Server-only bridge to the NestJS API.
 *
 * Every Server Action calls through this module so that:
 * - httpOnly auth cookies stay on the Next.js origin,
 * - the incoming cookie jar is forwarded explicitly to the backend,
 * - rotated cookies returned by the backend are written back to the browser,
 * - a single transparent refresh happens when the access token has expired.
 */

const RAW_API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000";

const API_URL = RAW_API_URL.replace(/\/+$/, "");

const ACCESS_COOKIE = "syllantra_access_token";
const REFRESH_COOKIE = "syllantra_refresh_token";

const RETRY_EXEMPT_PREFIXES = [
  "/auth/login",
  "/auth/onboard",
  "/auth/refresh",
  "/auth/logout",
];

export class BackendError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "BackendError";
    this.status = status;
    this.details = details;
  }
}

type BackendMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface BackendRequestOptions {
  method?: BackendMethod;
  body?: unknown;
  retryOnUnauthorized?: boolean;
}

interface CookieWriteOptions {
  httpOnly?: boolean;
  sameSite?: "lax" | "strict" | "none";
  secure?: boolean;
  path?: string;
  maxAge?: number;
  expires?: Date;
}

interface MutableCookieStore {
  get(name: string): { value: string } | undefined;
  set(name: string, value: string, options?: CookieWriteOptions): void;
  delete(name: string): void;
}

async function getCookieStore(): Promise<MutableCookieStore> {
  return (await cookies()) as unknown as MutableCookieStore;
}

function readCookieValue(
  store: MutableCookieStore,
  name: string,
): string | undefined {
  return store.get(name)?.value;
}

async function buildCookieHeader(onlyRefresh = false): Promise<string> {
  const store = await getCookieStore();
  const parts: string[] = [];
  const accessToken =
    readCookieValue(store, ACCESS_COOKIE) ??
    readCookieValue(store, "eduos_access_token") ??
    readCookieValue(store, "cohort_access_token");
  const refreshToken =
    readCookieValue(store, REFRESH_COOKIE) ??
    readCookieValue(store, "eduos_refresh_token") ??
    readCookieValue(store, "cohort_refresh_token");

  if (!onlyRefresh && accessToken) {
    parts.push(`${ACCESS_COOKIE}=${accessToken}`);
  }

  if (refreshToken) {
    parts.push(`${REFRESH_COOKIE}=${refreshToken}`);
  }

  return parts.join("; ");
}

function readSetCookies(response: Response): string[] {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

interface ParsedCookie {
  name: string;
  value: string;
  maxAge?: number;
  expires?: Date;
}

function parseSetCookie(raw: string): ParsedCookie | null {
  const [pair, ...attributes] = raw.split(";");
  const separator = pair.indexOf("=");

  if (separator <= 0) return null;

  const name = pair.slice(0, separator).trim();
  const value = pair.slice(separator + 1).trim();

  if (name !== ACCESS_COOKIE && name !== REFRESH_COOKIE) return null;

  const parsed: ParsedCookie = { name, value };

  for (const attribute of attributes) {
    const index = attribute.indexOf("=");
    const key = (index === -1 ? attribute : attribute.slice(0, index))
      .trim()
      .toLowerCase();
    const attributeValue =
      index === -1 ? "" : attribute.slice(index + 1).trim();

    if (key === "max-age" && attributeValue) {
      const maxAge = Number(attributeValue);
      if (Number.isFinite(maxAge)) parsed.maxAge = maxAge;
    }

    if (key === "expires" && attributeValue) {
      const expires = new Date(attributeValue);
      if (!Number.isNaN(expires.getTime())) parsed.expires = expires;
    }
  }

  return parsed;
}

async function persistAuthCookies(response: Response): Promise<void> {
  const rawCookies = readSetCookies(response);
  if (rawCookies.length === 0) return;

  const store = await getCookieStore();

  for (const raw of rawCookies) {
    const parsed = parseSetCookie(raw);
    if (!parsed) continue;

    const cleared =
      parsed.value === "" ||
      parsed.maxAge === 0 ||
      (parsed.expires !== undefined && parsed.expires.getTime() <= Date.now());

    if (cleared) {
      store.delete(parsed.name);
      continue;
    }

    store.set(parsed.name, parsed.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      ...(parsed.maxAge !== undefined ? { maxAge: parsed.maxAge } : {}),
      ...(parsed.expires !== undefined && parsed.maxAge === undefined
        ? { expires: parsed.expires }
        : {}),
    });
  }
}

export async function clearAuthCookies(): Promise<void> {
  const store = await getCookieStore();

  for (const name of [
    ACCESS_COOKIE,
    REFRESH_COOKIE,
    "eduos_access_token",
    "eduos_refresh_token",
    "cohort_access_token",
    "cohort_refresh_token",
  ]) {
    store.delete(name);
  }
}

async function refreshSession(): Promise<boolean> {
  const cookieHeader = await buildCookieHeader(true);

  if (!cookieHeader) return false;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        await clearAuthCookies();
      }
      return false;
    }

    await persistAuthCookies(response);
    return true;
  } catch {
    return false;
  }
}

function parseBody(text: string): unknown {
  if (!text) return undefined;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function extractMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const message = record.message;

    if (Array.isArray(message)) {
      return message.map(String).join(", ");
    }

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
  }

  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  if (status === 401) return "You need to sign in to continue";
  if (status === 403) return "You do not have permission to do that";
  if (status === 404) return "The requested resource was not found";
  return "The Syllantra API could not complete this request";
}

export async function backendFetch<T>(
  path: string,
  options: BackendRequestOptions = {},
): Promise<T> {
  if (!path.startsWith("/")) {
    throw new Error(`Backend path must be absolute: ${path}`);
  }

  const method = options.method ?? "GET";
  const retryOnUnauthorized = options.retryOnUnauthorized !== false;

  const execute = async () => {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    const cookieHeader = await buildCookieHeader();
    if (cookieHeader) {
      headers.Cookie = cookieHeader;
    }

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    try {
      return await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body:
          options.body === undefined ? undefined : JSON.stringify(options.body),
        cache: "no-store",
        redirect: "manual",
      });
    } catch {
      throw new BackendError(
        "The Syllantra API is unreachable. Start the backend service and try again.",
        0,
      );
    }
  };

  let response = await execute();

  const canRetry =
    retryOnUnauthorized &&
    response.status === 401 &&
    !RETRY_EXEMPT_PREFIXES.some((prefix) => path.startsWith(prefix));

  if (canRetry && (await refreshSession())) {
    response = await execute();
  }

  await persistAuthCookies(response);

  const payload = parseBody(await response.text());

  if (!response.ok) {
    throw new BackendError(
      extractMessage(payload, response.status),
      response.status,
      payload,
    );
  }

  return payload as T;
}

function mapStatusToCode(status: number): ActionErrorCode {
  switch (status) {
    case 400:
    case 422:
      return "VALIDATION";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    case 0:
    case 502:
    case 503:
    case 504:
      return "UNAVAILABLE";
    default:
      return "ERROR";
  }
}

export function toActionError(error: unknown): ActionError {
  if (error instanceof BackendError) {
    return {
      code: mapStatusToCode(error.status),
      message: error.message,
      status: error.status,
    };
  }

  return {
    code: "ERROR",
    message:
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again.",
    status: 500,
  };
}
