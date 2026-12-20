"use client";

import { useEffect } from "react";
import { applyTheme, resolveTheme, storedTheme } from "@/lib/theme";

export function ThemeSync() {
  useEffect(() => {
    const sync = () => applyTheme(resolveTheme());
    sync();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMedia = () => {
      if (!storedTheme()) sync();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "theme" || event.key === null) sync();
    };

    media.addEventListener("change", onMedia);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", onMedia);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return null;
}
