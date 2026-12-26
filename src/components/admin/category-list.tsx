import { deleteCategory } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { dangerClass } from "@/components/admin/ui";
import type { ApiCategory } from "@/lib/portfolio-api";

export function CategoryList({ items }: { items: ApiCategory[] }) {
  return (
    <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
      {items.map((item, index) => {
        const used = item.projectCount ?? 0;
        return (
          <li
            key={item.id ?? item.name}
            className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
              index > 0 ? "border-t border-line" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="font-medium break-words">{item.name}</p>
              <p className="mt-1 text-sm text-muted">
                {used === 0 ? "No projects" : used === 1 ? "1 project" : `${used} projects`}
              </p>
            </div>
            <form action={deleteCategory}>
              <input type="hidden" name="id" value={item.id} />
              <SubmitButton
                className={dangerClass}
                pendingLabel="Deleting…"
                confirmMessage={
                  used > 0
                    ? `${item.name} still has projects. Delete anyway? The API will refuse until those projects are moved or removed.`
                    : `Delete the ${item.name} category?`
                }
              >
                Delete
              </SubmitButton>
            </form>
          </li>
        );
      })}
    </ul>
  );
}
