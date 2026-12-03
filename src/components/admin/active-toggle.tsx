"use client";

import { useFormStatus } from "react-dom";

type ActiveToggleProps = {
  defaultChecked?: boolean;
  name?: string;
  form?: string;
  compact?: boolean;
};

function SwitchControl({
  defaultChecked,
  name,
  form,
  compact,
}: {
  defaultChecked: boolean;
  name: string;
  form?: string;
  compact?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <span className={`relative inline-flex shrink-0 items-center ${pending ? "opacity-60" : ""}`}>
      <input
        type="checkbox"
        name={name}
        form={form}
        defaultChecked={defaultChecked}
        disabled={pending}
        aria-busy={pending}
        className="peer sr-only"
        onChange={form ? (event) => event.currentTarget.form?.requestSubmit() : undefined}
      />
      <span
        aria-hidden
        className={`${compact ? "h-6 w-10" : "h-7 w-12"} rounded-full bg-[color-mix(in_srgb,var(--ink)_18%,transparent)] transition peer-checked:bg-moss peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ink)]`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute top-0.5 left-0.5 rounded-full bg-paper shadow transition ${
          compact ? "size-5 peer-checked:translate-x-4" : "size-6 peer-checked:translate-x-5"
        }`}
      />
    </span>
  );
}

function CompactLabel({ defaultChecked }: { defaultChecked: boolean }) {
  const { pending } = useFormStatus();
  if (pending) return <span className="font-medium text-muted">Updating…</span>;
  return <span className="font-medium text-ink">{defaultChecked ? "Visible" : "Hidden"}</span>;
}

export function ActiveToggle({
  defaultChecked = true,
  name = "active",
  form,
  compact = false,
}: ActiveToggleProps) {
  if (compact) {
    return (
      <label className="inline-flex items-center gap-2.5 text-sm">
        <SwitchControl defaultChecked={defaultChecked} name={name} form={form} compact />
        <CompactLabel defaultChecked={defaultChecked} />
      </label>
    );
  }

  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
      <span>
        <span className="font-medium text-ink">Show on the public site</span>
        <span className="mt-1 block text-muted">Off hides this entry without deleting it.</span>
      </span>
      <SwitchControl defaultChecked={defaultChecked} name={name} form={form} />
    </label>
  );
}
