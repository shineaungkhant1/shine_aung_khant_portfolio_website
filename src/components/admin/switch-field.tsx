"use client";

export function SwitchField({
  name,
  defaultChecked = false,
  title,
  description,
}: {
  name: string;
  defaultChecked?: boolean;
  title: string;
  description: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
      <span>
        <span className="font-medium text-ink">{title}</span>
        <span className="mt-1 block text-muted">{description}</span>
      </span>
      <span className="relative inline-flex shrink-0 items-center">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
        <span
          aria-hidden
          className="h-7 w-12 rounded-full bg-[color-mix(in_srgb,var(--ink)_18%,transparent)] transition peer-checked:bg-moss peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ink)]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-0.5 left-0.5 size-6 rounded-full bg-paper shadow transition peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}
