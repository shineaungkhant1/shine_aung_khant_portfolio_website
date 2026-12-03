import Link from "next/link";
import { toggleProjectActive } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { EmptyState, Notice, PageHeader, primaryClass } from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiProject } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function ProjectsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let projects: ApiProject[];
  try {
    projects = await apiGet<ApiProject[]>("/api/projects");
  } catch (error) {
    redirectOnApiError(error);
  }

  const hidden = projects.filter((project) => project.active === false).length;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Projects"
        description={
          hidden
            ? `${projects.length} total · ${hidden} hidden from the public site`
            : "Manage case studies and which ones appear on the public site."
        }
        actions={
          <Link href="/admin/projects/new" className={primaryClass}>
            New project
          </Link>
        }
      />
      <Notice saved={query.saved} error={query.error} />

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          body="Create the first project to populate the work section."
          action={
            <Link href="/admin/projects/new" className={primaryClass}>
              New project
            </Link>
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
          {projects.map((project, index) => {
            const formId = `visibility-${project.slug}`;
            return (
              <li
                key={project.slug}
                className={`flex flex-col gap-3 px-5 py-4 transition hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] sm:flex-row sm:items-center sm:justify-between ${
                  index > 0 ? "border-t border-line" : ""
                } ${project.active === false ? "opacity-70" : ""}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{project.name}</p>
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
                  <form id={formId} action={toggleProjectActive}>
                    <input type="hidden" name="slug" value={project.slug} />
                    <ActiveToggle compact form={formId} defaultChecked={project.active !== false} />
                  </form>
                  <Link
                    href={`/admin/projects/${project.slug}`}
                    className="shrink-0 rounded-full px-3 py-2 text-sm text-clay transition hover:bg-[color-mix(in_srgb,var(--clay)_10%,transparent)]"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
