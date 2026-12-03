import { createEducation } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { EducationList } from "@/components/admin/education-list";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  EmptyState,
  Notice,
  PageHeader,
  fieldClass,
  labelClass,
  primaryClass,
} from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiEducation } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function EducationAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let items: ApiEducation[];
  try {
    items = await apiGet<ApiEducation[]>("/api/education");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Education" description="Toggle visibility instantly. Hidden entries stay here but leave the about page." />
      <Notice saved={query.saved} error={query.error} />

      <details className="rounded-[1.4rem] border border-line bg-card">
        <summary className="cursor-pointer list-none px-5 py-4 font-medium marker:content-none sm:px-6 [&::-webkit-details-marker]:hidden">
          Add education
          <span className="mt-1 block text-sm font-normal text-muted">Create a new school or program entry.</span>
        </summary>
        <form action={createEducation} className="grid gap-4 border-t border-line px-5 py-5 sm:px-6">
          <label className={labelClass}>
            Title
            <input className={fieldClass} name="title" required />
          </label>
          <label className={labelClass}>
            School
            <input className={fieldClass} name="org" required />
          </label>
          <label className={labelClass}>
            Period
            <input className={fieldClass} name="period" required />
          </label>
          <ActiveToggle />
          <div>
            <SubmitButton className={primaryClass} pendingLabel="Adding…">
              Add education
            </SubmitButton>
          </div>
        </form>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No education yet" body="Add a school or program to show on the about page." />
      ) : (
        <EducationList items={items} />
      )}
    </div>
  );
}
