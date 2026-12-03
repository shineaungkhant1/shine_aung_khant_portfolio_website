"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ToggleResult = { ok: true } | { ok: false; error: string };

export function VisibilitySwitch({
  active,
  onToggle,
  refresh = true,
}: {
  active: boolean;
  onToggle: (next: boolean) => Promise<ToggleResult>;
  /** Soft-refresh server components after a successful toggle. Disable when the parent already updates local state. */
  refresh?: boolean;
}) {
  const router = useRouter();
  const [visible, setVisible] = useState(active);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setVisible(active);
  }, [active]);

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <label className={`inline-flex cursor-pointer items-center gap-2.5 text-sm ${pending ? "opacity-70" : ""}`}>
        <span className="relative inline-flex shrink-0 items-center">
          <input
            type="checkbox"
            checked={visible}
            disabled={pending}
            aria-busy={pending}
            className="peer sr-only"
            onChange={() => {
              const next = !visible;
              setVisible(next);
              setError(null);
              startTransition(async () => {
                const result = await onToggle(next);
                if (!result.ok) {
                  setVisible(!next);
                  setError(result.error);
                  return;
                }
                if (refresh) router.refresh();
              });
            }}
          />
          <span
            aria-hidden
            className="h-6 w-10 rounded-full bg-[color-mix(in_srgb,var(--ink)_18%,transparent)] transition peer-checked:bg-moss peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ink)]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-paper shadow transition peer-checked:translate-x-4"
          />
        </span>
        <span className="min-w-[3.75rem] font-medium text-ink">{visible ? "Visible" : "Hidden"}</span>
      </label>
      {error ? <p className="max-w-[12rem] text-right text-xs text-clay">{error}</p> : null}
    </div>
  );
}
