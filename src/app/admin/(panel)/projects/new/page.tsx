import { createProject } from "@/app/admin/actions";
import { ProjectFields } from "@/components/admin/project-fields";
import { SubmitButton } from "@/components/admin/submit-button";
import { BackLink, Notice, PageHeader, Panel, primaryClass } from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiCategory } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  let categories: ApiCategory[];
  try {
    categories = await apiGet<ApiCategory[]>("/api/categories");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-6">
      <div>
        <BackLink href="/admin/projects">Projects</BackLink>
        <div className="mt-4">
          <PageHeader title="New project" description="Add a case study, then upload an app icon and optional cover image." />
        </div>
      </div>
      <Notice error={query.error} />
      <form action={createProject} className="grid gap-5">
        <Panel title="Project details">
          <ProjectFields categories={categories.map((category) => category.name)} />
        </Panel>
        <div className="flex justify-stretch sm:justify-end">
          <SubmitButton className={primaryClass} pendingLabel="Creating…">
            Create project
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
