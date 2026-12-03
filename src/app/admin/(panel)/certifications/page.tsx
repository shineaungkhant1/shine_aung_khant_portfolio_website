import { createCertification } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { CertificationList } from "@/components/admin/certification-list";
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
        description="Upload a file or keep an external link. Toggle visibility without a page refresh."
      />
      <Notice saved={query.saved} error={query.error} />

      <details className="rounded-[1.4rem] border border-line bg-card">
        <summary className="cursor-pointer list-none px-5 py-4 font-medium marker:content-none sm:px-6 [&::-webkit-details-marker]:hidden">
          Add certificate
          <span className="mt-1 block text-sm font-normal text-muted">Upload a PDF/image or paste a public URL.</span>
        </summary>
        <form action={createCertification} className="grid gap-4 border-t border-line px-5 py-5 sm:px-6">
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
            <span className={hintClass}>Use this only if you are not uploading a file.</span>
          </label>
          <ActiveToggle />
          <div>
            <SubmitButton className={primaryClass} pendingLabel="Adding…">
              Add certificate
            </SubmitButton>
          </div>
        </form>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No certificates yet" body="Add a credential file or link for the about page." />
      ) : (
        <CertificationList items={items} />
      )}
    </div>
  );
}
