import { createCategory } from "@/app/admin/actions";
import { CategoryList } from "@/components/admin/category-list";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  EmptyState,
  Notice,
  PageHeader,
  Panel,
  fieldClass,
  hintClass,
  labelClass,
  primaryClass,
} from "@/components/admin/ui";
import { redirectOnApiError } from "@/lib/admin-problem";
import { apiGet, type ApiCategory } from "@/lib/portfolio-api";

export const dynamic = "force-dynamic";

export default async function CategoriesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let items: ApiCategory[];
  try {
    items = await apiGet<ApiCategory[]>("/api/categories");
  } catch (error) {
    redirectOnApiError(error);
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Categories"
        description="Add a category for project forms and the public work filter. A category can be deleted after its projects are moved or removed."
      />
      <Notice saved={query.saved} error={query.error} />

      <Panel title="Add category" description="Create a label such as Mobility or Fintech.">
        <form action={createCategory} className="grid gap-4">
          <label className={labelClass}>
            Name
            <input className={fieldClass} name="name" required maxLength={40} placeholder="Mobility" />
            <span className={hintClass}>Up to 40 characters. Letters, numbers, spaces, and &amp; / &apos; - are allowed.</span>
          </label>
          <div>
            <SubmitButton className={primaryClass} pendingLabel="Adding…">
              Add category
            </SubmitButton>
          </div>
        </form>
      </Panel>

      {items.length === 0 ? (
        <EmptyState title="No categories yet" body="Add a category before creating projects." />
      ) : (
        <CategoryList items={items} />
      )}
    </div>
  );
}
