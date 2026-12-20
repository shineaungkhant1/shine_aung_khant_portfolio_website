"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toggleProjectActive } from "@/app/admin/actions";
import { VisibilitySwitch } from "@/components/admin/visibility-switch";
import type { ApiProject } from "@/lib/portfolio-api";

export function ProjectList({ projects }: { projects: ApiProject[] }) {
  const [rows, setRows] = useState(projects);
  const hidden = useMemo(() => rows.filter((project) => project.active === false).length, [rows]);

  useEffect(() => {
    setRows(projects);
  }, [projects]);

  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted">
        {rows.length} total · {hidden} hidden from the public site
      </p>
      <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
        {rows.map((project, index) => (
          <li
            key={project.slug}
            className={`flex flex-col gap-3 px-5 py-4 transition hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] sm:flex-row sm:items-center sm:justify-between ${
              index > 0 ? "border-t border-line" : ""
            } ${project.active === false ? "opacity-70" : ""}`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="min-w-0 truncate font-medium">{project.name}</p>
                {project.featured ? (
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--moss)_16%,transparent)] px-2.5 py-0.5 text-xs text-moss">
                    Featured
                  </span>
                ) : null}
              </div>
              <p className="mt-1 truncate text-sm text-muted">
                {project.category} · {project.org} · {project.period}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <VisibilitySwitch
                refresh={false}
                active={project.active !== false}
                onToggle={async (next) => {
                  setRows((current) =>
                    current.map((row) => (row.slug === project.slug ? { ...row, active: next } : row)),
                  );
                  const result = await toggleProjectActive(project.slug, next);
                  if (!result.ok) {
                    setRows((current) =>
                      current.map((row) => (row.slug === project.slug ? { ...row, active: !next } : row)),
                    );
                  }
                  return result;
                }}
              />
              <Link
                href={`/admin/projects/${project.slug}`}
                className="shrink-0 rounded-full px-3 py-2 text-sm text-clay transition hover:bg-[color-mix(in_srgb,var(--clay)_10%,transparent)]"
              >
                Edit
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
