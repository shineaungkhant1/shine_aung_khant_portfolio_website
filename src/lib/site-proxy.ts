import "server-only";
import { headers } from "next/headers";

function ingestSecret() {
  if (process.env.SECURITY_INGEST_SECRET) return process.env.SECURITY_INGEST_SECRET;
  return process.env.NODE_ENV === "production" ? "" : "local-security-ingest";
}

function firstIp(value: string | null) {
  if (!value) return "";
  return value.split(",")[0]?.trim() ?? "";
}

export function clientIpFrom(headerList: Headers) {
  const vercel = firstIp(headerList.get("x-vercel-forwarded-for"));
  if (vercel) return vercel;
  const realIp = headerList.get("x-real-ip") ?? headerList.get("cf-connecting-ip");
  if (realIp?.trim()) return realIp.trim();
  const forwarded = headerList.get("x-forwarded-for");
  if (!forwarded) return "";
  const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
  return hops[hops.length - 1] ?? "";
}

export async function siteProxyHeaders() {
  const headerList = await headers();
  const next: Record<string, string> = {};
  const secret = ingestSecret();
  const ip = clientIpFrom(headerList);
  if (secret) next["X-Security-Ingest"] = secret;
  if (ip) next["X-Portfolio-Client-IP"] = ip;
  return next;
}
