import {
  createEducation,
  deleteEducation,
  toggleEducationActive,
  updateEducation,
} from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  EmptyState,
  Notice,
  PageHeader,
  dangerClass,
  fieldClass,
  labelClass,
  primaryClass,
  secondaryClass,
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
      <PageHeader title="Education" description="Schools and programs listed on the public site." />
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
        <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
          {items.map((item, index) => {
            const formId = `education-visibility-${item.id}`;
            return (
              <li
                key={item.id}
                className={`${index > 0 ? "border-t border-line" : ""} ${item.active === false ? "opacity-70" : ""}`}
              >
                <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {item.org} · {item.period}
                    </p>
                  </div>
                  <form id={formId} action={toggleEducationActive} className="shrink-0">
                    <input type="hidden" name="id" value={item.id} />
                    <ActiveToggle compact form={formId} defaultChecked={item.active !== false} />
                  </form>
                </div>
                <details className="border-t border-line">
                  <summary className="cursor-pointer list-none px-5 py-3 text-sm text-clay marker:content-none [&::-webkit-details-marker]:hidden">
                    Edit details
                  </summary>
                  <div className="grid gap-4 px-5 pb-5">
                    <form action={updateEducation} className="grid gap-4">
                      <input type="hidden" name="id" value={item.id} />
                      <label className={labelClass}>
                        Title
                        <input className={fieldClass} name="title" required defaultValue={item.title} />
                      </label>
                      <label className={labelClass}>
                        School
                        <input className={fieldClass} name="org" required defaultValue={item.org} />
                      </label>
                      <label className={labelClass}>
                        Period
                        <input className={fieldClass} name="period" required defaultValue={item.period} />
                      </label>
                      <ActiveToggle defaultChecked={item.active !== false} />
                      <div>
                        <SubmitButton className={secondaryClass} pendingLabel="Saving…">
                          Save
                        </SubmitButton>
                      </div>
                    </form>
                    <form action={deleteEducation} className="border-t border-line pt-4">
                      <input type="hidden" name="id" value={item.id} />
                      <SubmitButton className={dangerClass} pendingLabel="Deleting…" confirmMessage="Delete this education?">
                        Delete
                      </SubmitButton>
                    </form>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
