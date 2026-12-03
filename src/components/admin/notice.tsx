"use client";

import { useEffect, useState } from "react";

export function Notice({ saved, error }: { saved?: string; error?: string }) {
  const [visible, setVisible] = useState(Boolean(saved || error));

  useEffect(() => {
    setVisible(Boolean(saved || error));
    if (!saved && !error) return;

    const timeout = window.setTimeout(() => {
      setVisible(false);
      const url = new URL(window.location.href);
      url.searchParams.delete("saved");
      url.searchParams.delete("error");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }, 3200);

    return () => window.clearTimeout(timeout);
  }, [saved, error]);

  if (!visible) return null;

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-2xl border border-clay/35 bg-[color-mix(in_srgb,var(--clay)_10%,var(--card))] px-4 py-3 text-sm text-clay"
      >
        {error}
      </p>
    );
  }

  return (
    <p
      role="status"
      className="rounded-2xl border border-moss/35 bg-[color-mix(in_srgb,var(--moss)_10%,var(--card))] px-4 py-3 text-sm text-moss"
    >
      Saved. The public site is updating now.
    </p>
  );
}
