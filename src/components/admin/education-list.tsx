"use client";

import { useEffect, useState } from "react";
import { deleteEducation, toggleEducationActive, updateEducation } from "@/app/admin/actions";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { SubmitButton } from "@/components/admin/submit-button";
import { VisibilitySwitch } from "@/components/admin/visibility-switch";
import { dangerClass, fieldClass, labelClass, secondaryClass } from "@/components/admin/ui";
import type { ApiEducation } from "@/lib/portfolio-api";

export function EducationList({ items }: { items: ApiEducation[] }) {
  const [rows, setRows] = useState(items);

  useEffect(() => {
    setRows(items);
  }, [items]);

  return (
    <ul className="overflow-hidden rounded-[1.4rem] border border-line bg-card">
      {rows.map((item, index) => (
        <li
          key={item.id}
          className={`${index > 0 ? "border-t border-line" : ""} ${item.active === false ? "opacity-70" : ""}`}
        >
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium break-words">{item.title}</p>
              <p className="mt-1 text-sm break-words text-muted">
                {item.org} · {item.period}
              </p>
            </div>
            <VisibilitySwitch
              refresh={false}
              active={item.active !== false}
              onToggle={async (next) => {
                setRows((current) =>
                  current.map((row) => (row.id === item.id ? { ...row, active: next } : row)),
                );
                const result = await toggleEducationActive(String(item.id), next);
                if (!result.ok) {
                  setRows((current) =>
                    current.map((row) => (row.id === item.id ? { ...row, active: !next } : row)),
                  );
                }
                return result;
              }}
            />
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
      ))}
    </ul>
  );
}
