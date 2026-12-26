import { PageHeader, Panel } from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiSecurityEvent, type ApiSecuritySummary } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

const emptySummary: ApiSecuritySummary = {
  todayEvents: 0,
  weekEvents: 0,
  uniqueIpsToday: 0,
  uniqueIpsWeek: 0,
  topTypes: [],
  topIps: [],
  recent: [],
};

function when(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function label(value?: string | null) {
  return value && value.trim() ? value : "Unknown";
}

function locationOf(event: ApiSecurityEvent) {
  if (event.locationLabel) return event.locationLabel;
  const parts = [event.city, event.region, event.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "Unknown";
}

function hasCoords(latitude?: number | null, longitude?: number | null) {
  return latitude != null && longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude);
}

function formatCoord(value: number) {
  return value.toFixed(4);
}

function coordsLabel(latitude?: number | null, longitude?: number | null) {
  if (!hasCoords(latitude, longitude)) return "Unknown";
  return `${formatCoord(latitude!)}, ${formatCoord(longitude!)}`;
}

function mapHref(latitude: number, longitude: number) {
  // Google Maps resolves on networks where OpenStreetMap DNS is blocked.
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}

function MapLink({ latitude, longitude }: { latitude: number; longitude: number }) {
  return (
    <a
      href={mapHref(latitude, longitude)}
      className="underline decoration-line underline-offset-4 transition hover:text-clay"
      target="_blank"
      rel="noreferrer"
    >
      Open approximate IP location
    </a>
  );
}

function unknownCoords(event: ApiSecurityEvent) {
  if (event.locationLabel === "Local or private network") {
    return "Unknown — local or private IPs have no public latitude or longitude";
  }
  return "Unknown — this request did not include public coordinates";
}

export default async function AdminSecurityPage() {
  let summary = emptySummary;
  try {
    summary = await apiGet<ApiSecuritySummary>("/api/security/summary");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-8">
      <PageHeader
        title="Security"
        description="Attack attempts against the public site and API. Location and coordinates are approximate from the IP. A real name or GPS device location is not available from these requests."
      />

      <Panel title="Attack volume" description="Counts include probes, injection attempts, failed admin logins, and rate-limit lockouts.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Events today", value: summary.todayEvents },
            { label: "Events · 7 days", value: summary.weekEvents },
            { label: "Unique IPs today", value: summary.uniqueIpsToday },
            { label: "Unique IPs · 7 days", value: summary.uniqueIpsWeek },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-paper/70 px-4 py-4">
              <p className="text-xs tracking-[0.14em] text-muted uppercase">{stat.label}</p>
              <p className="mt-3 font-serif text-4xl tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">Attack types · 7 days</p>
            {summary.topTypes.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No attack patterns recorded yet.</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {summary.topTypes.map((item) => (
                  <li key={item.attackType} className="flex min-w-0 items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 break-words font-medium text-ink">{item.attackType.replaceAll("_", " ")}</span>
                    <span className="shrink-0 text-muted">{item.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">Top source IPs · 7 days</p>
            {summary.topIps.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No source IPs recorded yet.</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {summary.topIps.map((item) => (
                  <li key={item.ip} className="min-w-0 text-sm">
                    <div className="flex min-w-0 items-baseline justify-between gap-3">
                      <span className="min-w-0 font-medium break-words text-ink [overflow-wrap:anywhere]">
                        {item.ip}
                        {item.locationLabel ? ` · ${item.locationLabel}` : ""}
                      </span>
                      <span className="shrink-0 text-muted">{item.count}</span>
                    </div>
                    <p className="mt-1 break-words text-muted [overflow-wrap:anywhere]">
                      Lat / long {coordsLabel(item.latitude, item.longitude)}
                      {hasCoords(item.latitude, item.longitude) ? (
                        <>
                          {" · "}
                          <MapLink latitude={item.latitude!} longitude={item.longitude!} />
                        </>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Panel>

      <Panel
        title="Recent events"
        description="Each row keeps the request signals that were actually present, including latitude and longitude when the IP can be located. Missing fields stay marked unknown."
      >
        {summary.recent.length === 0 ? (
          <p className="text-sm text-muted">No security events recorded yet.</p>
        ) : (
          <ul className="grid gap-3">
            {summary.recent.map((event) => (
              <li key={event.id} className="rounded-2xl border border-line bg-paper/60 p-4">
                <details>
                  <summary className="cursor-pointer list-none">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          {event.attackType.replaceAll("_", " ")}
                          <span className="ml-2 text-xs tracking-[0.12em] text-muted uppercase">{event.severity}</span>
                        </p>
                        <p className="mt-1 break-all text-sm text-muted">
                          {label(event.method)} {label(event.path)}
                          {event.query ? `?${event.query}` : ""}
                        </p>
                        <p className="mt-1 break-words text-sm text-muted [overflow-wrap:anywhere]">
                          {locationOf(event)} · Lat / long {coordsLabel(event.latitude, event.longitude)}
                        </p>
                      </div>
                      <div className="min-w-0 text-sm break-all text-muted sm:shrink-0 sm:text-right">
                        <p>{when(event.occurredAt)}</p>
                        <p className="mt-1">{label(event.ip)}</p>
                      </div>
                    </div>
                  </summary>
                  <dl className="mt-4 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-muted">IP location</dt>
                      <dd className="mt-1 break-words text-ink">{locationOf(event)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Latitude</dt>
                      <dd className="mt-1 text-ink">
                        {hasCoords(event.latitude, event.longitude) ? formatCoord(event.latitude!) : unknownCoords(event)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Longitude</dt>
                      <dd className="mt-1 text-ink">
                        {hasCoords(event.latitude, event.longitude) ? formatCoord(event.longitude!) : unknownCoords(event)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Map</dt>
                      <dd className="mt-1 text-ink">
                        {hasCoords(event.latitude, event.longitude) ? (
                          <MapLink latitude={event.latitude!} longitude={event.longitude!} />
                        ) : (
                          "Unknown"
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Network</dt>
                      <dd className="mt-1 text-ink">{[event.isp, event.org].filter(Boolean).join(" · ") || "Unknown"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Name</dt>
                      <dd className="mt-1 text-ink">
                        {event.attemptedUsername
                          ? `Attempted username: ${event.attemptedUsername}`
                          : "Unknown — this request did not include a real name"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Device fingerprint</dt>
                      <dd className="mt-1 break-all text-ink">{label(event.deviceFingerprint)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Device ID</dt>
                      <dd className="mt-1 break-all text-ink">
                        {event.deviceId || "Unknown — browsers do not send a hardware device ID"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Device</dt>
                      <dd className="mt-1 text-ink">
                        {[event.deviceType, event.deviceOs, event.browser].filter(Boolean).join(" · ") || "Unknown"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Device location</dt>
                      <dd className="mt-1 text-ink">
                        {locationOf(event) === "Unknown"
                          ? "Unknown — only approximate IP location can be inferred"
                          : `${locationOf(event)} (approximate, from IP)`}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">User agent</dt>
                      <dd className="mt-1 break-all text-ink">{label(event.userAgent)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Language / source</dt>
                      <dd className="mt-1 text-ink">
                        {label(event.acceptLanguage)} · {label(event.source)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Host / referer</dt>
                      <dd className="mt-1 break-all text-ink">
                        {label(event.host)} · {label(event.referer)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Status / detail</dt>
                      <dd className="mt-1 text-ink">
                        {event.status ?? "—"} · {label(event.detail)}
                      </dd>
                    </div>
                    {event.forwardedFor ? (
                      <div className="sm:col-span-2">
                        <dt className="text-muted">Forwarded for</dt>
                        <dd className="mt-1 break-all text-ink">{event.forwardedFor}</dd>
                      </div>
                    ) : null}
                  </dl>
                </details>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
