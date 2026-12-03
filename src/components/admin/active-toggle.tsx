export function ActiveToggle({ defaultChecked = true }: { defaultChecked?: boolean }) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
      <input
        type="checkbox"
        name="active"
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 accent-[var(--ink)]"
      />
      <span>
        <span className="font-medium text-ink">Show on the public site</span>
        <span className="mt-1 block text-muted">Turn off to hide this entry without deleting it.</span>
      </span>
    </label>
  );
}
