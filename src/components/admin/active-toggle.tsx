"use client";

type ActiveToggleProps = {
  defaultChecked?: boolean;
  name?: string;
  /** When set, changing the switch submits this form immediately. */
  form?: string;
};

export function ActiveToggle({ defaultChecked = true, name = "active", form }: ActiveToggleProps) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
      <span>
        <span className="font-medium text-ink">Show on the public site</span>
        <span className="mt-1 block text-muted">Off hides this entry without deleting it.</span>
      </span>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          name={name}
          form={form}
          defaultChecked={defaultChecked}
          className="peer sr-only"
          onChange={form ? (event) => event.currentTarget.form?.requestSubmit() : undefined}
        />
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
