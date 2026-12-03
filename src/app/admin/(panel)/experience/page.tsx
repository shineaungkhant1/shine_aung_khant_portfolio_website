import { createExperience } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { ExperienceList } from "@/components/admin/experience-list";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  EmptyState,
  Notice,
  PageHeader,
  fieldClass,
  hintClass,
  labelClass,
  primaryClass,
} from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiExperience } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function ExperienceAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let items: ApiExperience[];
  try {
    items = await apiGet<ApiExperience[]>("/api/experience");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Experience" description="Toggle visibility instantly. Hidden roles stay here but leave the about page." />
      <Notice saved={query.saved} error={query.error} />

      <details className="rounded-[1.4rem] border border-line bg-card">
        <summary className="cursor-pointer list-none px-5 py-4 font-medium marker:content-none sm:px-6 [&::-webkit-details-marker]:hidden">
          Add a role
          <span className="mt-1 block text-sm font-normal text-muted">Create a new experience entry.</span>
        </summary>
        <div className="border-t border-line px-5 py-5 sm:px-6">
          <form action={createExperience} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Role
                <input className={fieldClass} name="role" required />
              </label>
              <label className={labelClass}>
                Organization
                <input className={fieldClass} name="org" required />
              </label>
              <label className={labelClass}>
                Place
                <input className={fieldClass} name="place" required />
              </label>
              <label className={labelClass}>
                Period
                <input className={fieldClass} name="period" required />
              </label>
            </div>
            <label className={labelClass}>
              Points
              <textarea className={fieldClass} name="points" rows={4} placeholder="One point per line" />
              <span className={hintClass}>Each line becomes a bullet on the public site.</span>
            </label>
            <ActiveToggle />
            <div>
              <SubmitButton className={primaryClass} pendingLabel="Adding…">
                Add role
              </SubmitButton>
            </div>
          </form>
        </div>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No experience yet" body="Add your first role to fill the about page career section." />
      ) : (
        <ExperienceList items={items} />
      )}
    </div>
  );
}
