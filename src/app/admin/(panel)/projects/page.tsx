import Link from "next/link";
import { ProjectList } from "@/components/admin/project-list";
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
        description="Toggle visibility instantly. Hidden projects stay in admin but leave the public site."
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
        <ProjectList projects={projects} />
      )}
    </div>
  );
}
