import {
  createCertification,
  deleteCertification,
  toggleCertificationActive,
  updateCertification,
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
import { apiGet, type ApiCertification } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

function certificateKind(href: string) {
  if (href.toLowerCase().endsWith(".pdf")) return "PDF";
  if (/\.(png|jpe?g|webp)$/i.test(href)) return "Image";
  if (href.startsWith("/uploads/")) return "File";
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "Link";
  }
}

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
        description="Upload a file or keep an external link. Visitors open these from the about page."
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
        <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
          {items.map((item, index) => {
            const formId = `cert-visibility-${item.id}`;
            const kind = certificateKind(item.href);
            return (
              <li
                key={item.id}
                className={`${index > 0 ? "border-t border-line" : ""} ${item.active === false ? "opacity-70" : ""}`}
              >
                <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{item.title}</p>
                      <span className="rounded-full bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] px-2.5 py-0.5 text-xs text-muted">
                        {kind}
                      </span>
                    </div>
                    <a
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                      className="mt-1 block truncate text-sm text-clay hover:underline"
                    >
                      Open current
                    </a>
                  </div>
                  <form id={formId} action={toggleCertificationActive} className="shrink-0">
                    <input type="hidden" name="id" value={item.id} />
                    <ActiveToggle compact form={formId} defaultChecked={item.active !== false} />
                  </form>
                </div>
                <details className="border-t border-line">
                  <summary className="cursor-pointer list-none px-5 py-3 text-sm text-clay marker:content-none [&::-webkit-details-marker]:hidden">
                    Edit details
                  </summary>
                  <div className="grid gap-4 px-5 pb-5">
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
                    <form action={deleteCertification} className="border-t border-line pt-4">
                      <input type="hidden" name="id" value={item.id} />
                      <SubmitButton
                        className={dangerClass}
                        pendingLabel="Deleting…"
                        confirmMessage="Delete this certificate?"
                      >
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
