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

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Projects"
        description="Manage case studies and which ones appear on the public site."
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
                className={`grid gap-4 px-5 py-4 transition hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] sm:grid-cols-[1fr_auto_auto] sm:items-center ${
                  index > 0 ? "border-t border-line" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{project.name}</p>
                    {project.featured ? (
                      <span className="rounded-full bg-[color-mix(in_srgb,var(--moss)_16%,transparent)] px-2.5 py-0.5 text-xs text-moss">
                        Featured
                      </span>
                    ) : null}
                    {project.active === false ? (
                      <span className="rounded-full bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] px-2.5 py-0.5 text-xs text-muted">
                        Hidden
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    {project.category} · {project.org} · {project.period}
                  </p>
                </div>

                <form id={formId} action={toggleProjectActive} className="min-w-[14rem]">
                  <input type="hidden" name="slug" value={project.slug} />
                  <ActiveToggle form={formId} defaultChecked={project.active !== false} />
                </form>

                <Link
                  href={`/admin/projects/${project.slug}`}
                  className="shrink-0 rounded-full px-3 py-2 text-sm text-clay transition hover:bg-[color-mix(in_srgb,var(--clay)_10%,transparent)]"
                >
                  Edit
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
