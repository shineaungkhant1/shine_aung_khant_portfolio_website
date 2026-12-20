"use client";

import { useEffect, useState } from "react";
import {
  deleteCertification,
  toggleCertificationActive,
  updateCertification,
} from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { SubmitButton } from "@/components/admin/submit-button";
import { VisibilitySwitch } from "@/components/admin/visibility-switch";
import { dangerClass, fieldClass, hintClass, labelClass, secondaryClass } from "@/components/admin/ui";
import type { ApiCertification } from "@/lib/portfolio-api";

function certificateKind(href: string) {
  if (href.toLowerCase().endsWith(".pdf")) return "PDF";
  if (/\.(png|jpe?g|webp)$/i.test(href)) return "Image";
  if (href.startsWith("/uploads/")) return "File";
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "Link";
  }
}

export function CertificationList({ items }: { items: ApiCertification[] }) {
  const [rows, setRows] = useState(items);

  useEffect(() => {
    setRows(items);
  }, [items]);

  return (
    <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
      {rows.map((item, index) => {
        const kind = certificateKind(item.href);
        return (
          <li
            key={item.id}
            className={`${index > 0 ? "border-t border-line" : ""} ${item.active === false ? "opacity-70" : ""}`}
          >
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium break-words">{item.title}</p>
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] px-2.5 py-0.5 text-xs text-muted">
                    {kind}
                  </span>
                </div>
                <a
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                  className="mt-1 block truncate text-sm text-clay hover:underline"
                >
                  Open current
                </a>
              </div>
              <VisibilitySwitch
                refresh={false}
                active={item.active !== false}
                onToggle={async (next) => {
                  setRows((current) =>
                    current.map((row) => (row.id === item.id ? { ...row, active: next } : row)),
                  );
                  const result = await toggleCertificationActive(String(item.id), next);
                  if (!result.ok) {
                    setRows((current) =>
                      current.map((row) => (row.id === item.id ? { ...row, active: !next } : row)),
                    );
                  }
                  return result;
                }}
              />
            </div>
            <details className="border-t border-line">
              <summary className="cursor-pointer list-none px-5 py-3 text-sm text-clay marker:content-none [&::-webkit-details-marker]:hidden">
                Edit details
              </summary>
              <div className="grid gap-4 px-5 pb-5">
                <form action={updateCertification} className="grid gap-4">
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="currentHref" value={item.href} />
                  <label className={labelClass}>
                    Title
                    <input className={fieldClass} name="title" required defaultValue={item.title} />
                  </label>
                  <label className={labelClass}>
                    Replace file
                    <input
                      className={fieldClass}
                      type="file"
                      name="certificateFile"
                      accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                    />
                    <span className={hintClass}>Leave empty to keep the current file or link.</span>
                  </label>
                  <label className={labelClass}>
                    Link
                    <input className={fieldClass} name="href" defaultValue={item.href} />
                    <span className={hintClass}>Site path such as /uploads/... or an https URL.</span>
                  </label>
                  <ActiveToggle defaultChecked={item.active !== false} />
                  <div>
                    <SubmitButton className={secondaryClass} pendingLabel="Saving…">
                      Save
                    </SubmitButton>
                  </div>
                </form>
                <form action={deleteCertification} className="border-t border-line pt-4">
                  <input type="hidden" name="id" value={item.id} />
                  <SubmitButton
                    className={dangerClass}
                    pendingLabel="Deleting…"
                    confirmMessage="Delete this certificate?"
                  >
                    Delete
                  </SubmitButton>
                </form>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
