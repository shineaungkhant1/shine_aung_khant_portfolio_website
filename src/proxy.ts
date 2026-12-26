import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { detectAttack } from "@/lib/attack-detect";

const ACCESS = "portfolio_access";
const REFRESH = "portfolio_refresh";
const DEVICE = "portfolio_device";
const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 60 * 60 * 24 * 14;
/** Keep well under Vercel's proxy budget; Render cold starts can exceed it. */
const REFRESH_TIMEOUT_MS = 2_500;
const REPORT_TIMEOUT_MS = 800;

function expired(token: string | undefined) {
  if (!token) return true;
  const parts = token.split(".");
  if (parts.length !== 3) return true;
  try {
    const padded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), "="));
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now() + 60_000;
  } catch {
    return true;
  }
}

function apiBase() {
  return (process.env.API_URL ?? "http://localhost:8080").replace(/\/$/, "");
}

function ingestSecret() {
  if (process.env.SECURITY_INGEST_SECRET) return process.env.SECURITY_INGEST_SECRET;
  return process.env.NODE_ENV === "production" ? "" : "local-security-ingest";
}

function clientIp(request: NextRequest) {
  const vercel = request.headers.get("x-vercel-forwarded-for");
  if (vercel) return vercel.split(",")[0]?.trim() || "";
  const realIp = request.headers.get("x-real-ip") ?? request.headers.get("cf-connecting-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    return hops[hops.length - 1] ?? "";
  }
  return "";
}

function decodeHeader(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function sanitizedHeaders(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("x-portfolio-access");
  headers.delete("x-portfolio-refresh");
  return headers;
}

function nextWithCleanHeaders(request: NextRequest) {
  return NextResponse.next({ request: { headers: sanitizedHeaders(request) } });
}

async function reportAttack(request: NextRequest) {
  const detected = detectAttack({
    path: request.nextUrl.pathname,
    query: request.nextUrl.searchParams.toString(),
    userAgent: request.headers.get("user-agent"),
  });
  if (!detected) return null;

  const secret = ingestSecret();
  if (secret) {
    try {
      await fetch(`${apiBase()}/api/security/report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Security-Ingest": secret,
        },
        body: JSON.stringify({
          source: "site",
          method: request.method,
          path: request.nextUrl.pathname,
          query: request.nextUrl.searchParams.toString(),
          ip: clientIp(request),
          forwardedFor: request.headers.get("x-forwarded-for"),
          userAgent: request.headers.get("user-agent"),
          acceptLanguage: request.headers.get("accept-language"),
          referer: request.headers.get("referer"),
          host: request.headers.get("host"),
          originHeader: request.headers.get("origin"),
          country: decodeHeader(request.headers.get("x-vercel-ip-country")),
          region: decodeHeader(request.headers.get("x-vercel-ip-country-region")),
          city: decodeHeader(request.headers.get("x-vercel-ip-city")),
          latitude: request.headers.get("x-vercel-ip-latitude"),
          longitude: request.headers.get("x-vercel-ip-longitude"),
          attackType: detected.attackType,
          severity: detected.severity,
          detail: detected.detail,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(REPORT_TIMEOUT_MS),
      });
    } catch {
      // Attack reporting must never block the public site.
    }
  }

  return detected;
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/admin")) {
    const detected = await reportAttack(request);
    if (detected) {
      return new NextResponse(null, { status: 404 });
    }
    return nextWithCleanHeaders(request);
  }

  if (path.startsWith("/admin/login")) {
    return nextWithCleanHeaders(request);
  }

  const access = request.cookies.get(ACCESS)?.value;
  const refresh = request.cookies.get(REFRESH)?.value;
  const deviceId = request.cookies.get(DEVICE)?.value;

  if (!expired(access)) {
    return nextWithCleanHeaders(request);
  }

  if (!refresh || !deviceId) {
    return signedOut(request, "session");
  }

  try {
    const proxyHeaders: Record<string, string> = { "Content-Type": "application/json" };
    const secret = ingestSecret();
    const ip = clientIp(request);
    if (secret) proxyHeaders["X-Security-Ingest"] = secret;
    if (ip) proxyHeaders["X-Portfolio-Client-IP"] = ip;
    const refreshed = await fetch(`${apiBase()}/api/auth/refresh`, {
      method: "POST",
      headers: proxyHeaders,
      body: JSON.stringify({ refreshToken: refresh, deviceId }),
      cache: "no-store",
      signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
    });
    if (!refreshed.ok) {
      return signedOut(request, "session");
    }
    const body = (await refreshed.json()) as { accessToken?: string; refreshToken?: string };
    if (!body.accessToken || !body.refreshToken) {
      return signedOut(request, "session");
    }
    const headers = sanitizedHeaders(request);
    headers.set("x-portfolio-access", body.accessToken);
    headers.set("x-portfolio-refresh", body.refreshToken);
    const response = NextResponse.next({ request: { headers } });
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set(ACCESS, body.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: ACCESS_MAX_AGE,
    });
    response.cookies.set(REFRESH, body.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: REFRESH_MAX_AGE,
    });
    return response;
  } catch {
    // Timeout / cold API / network — never block the edge past Vercel's limit.
    return signedOut(request, "api");
  }
}

function signedOut(request: NextRequest, error: "session" | "api") {
  const login = NextResponse.redirect(new URL(`/admin/login?error=${error}`, request.url));
  login.cookies.delete(ACCESS);
  login.cookies.delete(REFRESH);
  return login;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads/|projects/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|pdf|txt|xml|woff2?)$).*)"],
};
