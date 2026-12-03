import { createCertification, deleteCertification, updateCertification } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  Notice,
  PageHeader,
  Panel,
  dangerClass,
  fieldClass,
  hintClass,
  labelClass,
  primaryClass,
  secondaryClass,
} from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiCertification } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function CertificationsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let items: ApiCertification[];
  try {
    items = await apiGet<ApiCertification[]>("/api/certifications");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Certificates"
        description="Upload a PDF or image, or keep an external link. Visitors open these from the about page."
      />
      <Notice saved={query.saved} error={query.error} />

      <Panel title="Add certificate">
        <form action={createCertification} className="grid gap-4">
          <label className={labelClass}>
            Title
            <input className={fieldClass} name="title" required />
          </label>
          <label className={labelClass}>
            Certificate file
            <input
              className={fieldClass}
              type="file"
              name="certificateFile"
              accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
            />
            <span className={hintClass}>PDF, JPG, PNG, or WebP up to 5 MB.</span>
          </label>
          <label className={labelClass}>
            Or external link
            <input className={fieldClass} name="href" placeholder="https://" />
            <span className={hintClass}>Optional if you upload a file.</span>
          </label>
          <ActiveToggle />
          <div>
            <SubmitButton className={primaryClass} pendingLabel="Adding…">
              Add certificate
            </SubmitButton>
          </div>
        </form>
      </Panel>

      <div className="grid gap-4">
        {items.map((item) => (
          <Panel key={item.id} title={item.title} description={item.active === false ? "Hidden on the public site" : undefined}>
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
            <form action={deleteCertification} className="mt-4 border-t border-line pt-4">
              <input type="hidden" name="id" value={item.id} />
              <SubmitButton className={dangerClass} pendingLabel="Deleting…" confirmMessage="Delete this certificate?">
                Delete
              </SubmitButton>
            </form>
          </Panel>
        ))}
      </div>
    </div>
  );
}
