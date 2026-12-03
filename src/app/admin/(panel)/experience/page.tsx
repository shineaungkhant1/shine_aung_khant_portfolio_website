import {
  createExperience,
  deleteExperience,
  toggleExperienceActive,
  updateExperience,
} from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  EmptyState,
  Notice,
  PageHeader,
  dangerClass,
  fieldClass,
  hintClass,
  labelClass,
  primaryClass,
  secondaryClass,
} from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiExperience } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

function ExperienceFields({ item }: { item?: ApiExperience }) {
  return (
    <>
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Role
          <input className={fieldClass} name="role" required defaultValue={item?.role ?? ""} />
        </label>
        <label className={labelClass}>
          Organization
          <input className={fieldClass} name="org" required defaultValue={item?.org ?? ""} />
        </label>
        <label className={labelClass}>
          Place
          <input className={fieldClass} name="place" required defaultValue={item?.place ?? ""} />
        </label>
        <label className={labelClass}>
          Period
          <input className={fieldClass} name="period" required defaultValue={item?.period ?? ""} />
        </label>
      </div>
      <label className={labelClass}>
        Points
        <textarea
          className={fieldClass}
          name="points"
          rows={4}
          defaultValue={item?.points.join("\n") ?? ""}
          placeholder="One point per line"
        />
        <span className={hintClass}>Each line becomes a bullet on the public site.</span>
      </label>
      <ActiveToggle defaultChecked={item?.active !== false} />
    </>
  );
}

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
      <PageHeader title="Experience" description="Roles shown on the about page. Toggle visibility without deleting." />
      <Notice saved={query.saved} error={query.error} />

      <details className="rounded-[1.4rem] border border-line bg-card open:pb-0">
        <summary className="cursor-pointer list-none px-5 py-4 font-medium marker:content-none sm:px-6 [&::-webkit-details-marker]:hidden">
          Add a role
          <span className="mt-1 block text-sm font-normal text-muted">Create a new experience entry.</span>
        </summary>
        <div className="border-t border-line px-5 py-5 sm:px-6">
          <form action={createExperience} className="grid gap-4">
            <ExperienceFields />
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
        <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
          {items.map((item, index) => {
            const formId = `experience-visibility-${item.id}`;
            return (
              <li
                key={item.id}
                className={`${index > 0 ? "border-t border-line" : ""} ${item.active === false ? "opacity-70" : ""}`}
              >
                <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium">{item.role}</p>
                    <p className="mt-1 text-sm text-muted">
                      {item.org} · {item.place} · {item.period}
                    </p>
                  </div>
                  <form id={formId} action={toggleExperienceActive} className="shrink-0">
                    <input type="hidden" name="id" value={item.id} />
                    <ActiveToggle compact form={formId} defaultChecked={item.active !== false} />
                  </form>
                </div>
                <details className="border-t border-line">
                  <summary className="cursor-pointer list-none px-5 py-3 text-sm text-clay marker:content-none [&::-webkit-details-marker]:hidden">
                    Edit details
                  </summary>
                  <div className="grid gap-4 px-5 pb-5">
                    <form action={updateExperience} className="grid gap-4">
                      <ExperienceFields item={item} />
                      <div>
                        <SubmitButton className={secondaryClass} pendingLabel="Saving…">
                          Save role
                        </SubmitButton>
                      </div>
                    </form>
                    <form action={deleteExperience} className="border-t border-line pt-4">
                      <input type="hidden" name="id" value={item.id} />
                      <SubmitButton className={dangerClass} pendingLabel="Deleting…" confirmMessage={`Delete ${item.role}?`}>
                        Delete role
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
