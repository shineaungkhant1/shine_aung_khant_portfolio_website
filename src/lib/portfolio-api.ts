import "server-only";
import { readAccessToken } from "@/lib/admin-session";
import { siteProxyHeaders } from "@/lib/site-proxy";
import type { CategoryItem, CertificationItem, EducationItem, ExperienceItem, Profile, Project } from "@/lib/data";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

function base() {
  const url = (process.env.API_URL ?? "http://localhost:8080").replace(/\/$/, "");
  if (process.env.NODE_ENV === "production" && !url.startsWith("https://")) {
    throw new ApiError("Set API_URL to an https address.");
  }
  return url;
}

async function authorization() {
  const access = await readAccessToken();
  if (!access) {
    throw new ApiError("Unauthorized", 401);
  }
  return `Bearer ${access}`;
}

async function request<T>(
  path: string,
  init?: RequestInit,
  authenticated = true,
  timeoutMs = 15_000,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${base()}${path}`, {
      ...init,
      cache: "no-store",
      signal: init?.signal ?? AbortSignal.timeout(timeoutMs),
      headers: {
        ...(await siteProxyHeaders()),
        ...(authenticated ? { Authorization: await authorization() } : {}),
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("The API is not running. In the backend folder, run ./mvnw spring-boot:run");
  }

  if (response.status === 204) return undefined as T;
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(body?.error ?? `The API returned ${response.status}`, response.status);
  }
  return (await response.json()) as T;
}

export function apiGet<T>(path: string) {
  return request<T>(path);
}

export function apiSend<T>(path: string, method: "POST" | "PUT", body: unknown) {
  return request<T>(path, { method, body: JSON.stringify(body) });
}

export function apiPublic<T>(path: string, method: "POST", body: unknown, timeoutMs = 15_000) {
  return request<T>(path, { method, body: JSON.stringify(body) }, false, timeoutMs);
}

export function apiDelete(path: string) {
  return request<void>(path, { method: "DELETE" });
}

export async function apiUpload(file: File, kind: "photo" | "certificate" | "resume" | "project") {
  if (file.size > 5 * 1024 * 1024) {
    throw new ApiError("File must be 5 MB or smaller", 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const filename = (file as File).name || `${kind}.bin`;
  const type = file.type || "application/octet-stream";
  const body = new FormData();
  body.append("file", new Blob([bytes], { type }), filename);
  body.append("kind", kind);

  let response: Response;
  try {
    response = await fetch(`${base()}/api/uploads`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
      headers: { ...(await siteProxyHeaders()), Authorization: await authorization() },
      body,
    });
  } catch {
    throw new ApiError("The API is not running. In the backend folder, run ./mvnw spring-boot:run");
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(payload?.error ?? `The API returned ${response.status}`, response.status);
  }
  return (await response.json()) as { url: string; contentType: string; size: number };
}

export type ApiProfile = Profile;
export type ApiProject = Project;
export type ApiCategory = CategoryItem;
export type ApiExperience = ExperienceItem;
export type ApiEducation = EducationItem;
export type ApiCertification = CertificationItem;

export type ApiAnalyticsSummary = {
  todayViews: number;
  todayVisitors: number;
  weekViews: number;
  weekVisitors: number;
  last7Days: { day: string; views: number; visitors: number }[];
  topPages: { path: string; views: number; uniqueVisitors: number }[];
};

export type ApiSecurityEvent = {
  id: number;
  occurredAt: string;
  attackType: string;
  severity: string;
  method?: string;
  path?: string;
  query?: string;
  status?: number;
  ip?: string;
  forwardedFor?: string;
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  isp?: string;
  org?: string;
  locationLabel?: string;
  userAgent?: string;
  deviceType?: string;
  deviceOs?: string;
  browser?: string;
  deviceFingerprint?: string;
  deviceId?: string;
  attemptedUsername?: string;
  acceptLanguage?: string;
  referer?: string;
  host?: string;
  originHeader?: string;
  source?: string;
  detail?: string;
};

export type ApiSecuritySummary = {
  todayEvents: number;
  weekEvents: number;
  uniqueIpsToday: number;
  uniqueIpsWeek: number;
  topTypes: { attackType: string; count: number }[];
  topIps: { ip: string; count: number; locationLabel?: string; latitude?: number; longitude?: number }[];
  recent: ApiSecurityEvent[];
};
