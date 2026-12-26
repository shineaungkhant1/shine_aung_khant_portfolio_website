import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 60;
const buckets = new Map<string, { start: number; count: number }>();

function apiBase() {
  return (process.env.API_URL ?? "http://localhost:8080").replace(/\/$/, "");
}

function clientKey(request: Request) {
  const vercel = request.headers.get("x-vercel-forwarded-for");
  if (vercel) return vercel.split(",")[0]?.trim() || "unknown";
  const realIp = request.headers.get("x-real-ip") ?? request.headers.get("cf-connecting-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    return hops[hops.length - 1] ?? "unknown";
  }
  return "unknown";
}

function allow(key: string, now = Date.now()) {
  const existing = buckets.get(key);
  if (!existing || now - existing.start > WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 });
    return true;
  }
  if (existing.count >= MAX_PER_WINDOW) {
    return false;
  }
  existing.count += 1;
  return true;
}

function sanitizeBody(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const path = "path" in body && typeof body.path === "string" ? body.path.trim() : "";
  const visitorId = "visitorId" in body && typeof body.visitorId === "string" ? body.visitorId.trim() : "";
  if (!path.startsWith("/") || path.includes("://") || path.includes("..") || path.includes("//")) {
    return null;
  }
  if (!visitorId || visitorId.length > 128 || path.length > 300) {
    return null;
  }
  return { path, visitorId };
}

export async function POST(request: Request) {
  if (!allow(clientKey(request))) {
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const payload = sanitizeBody(body);
  if (!payload) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    await fetch(`${apiBase()}/api/analytics/pageview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": request.headers.get("user-agent") ?? "portfolio-site",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    // Tracking must never break browsing.
  }

  return new NextResponse(null, { status: 204 });
}
