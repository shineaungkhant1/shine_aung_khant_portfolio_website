"use client";

import { useEffect } from "react";

export function ViewportSync() {
  useEffect(() => {
    const root = document.documentElement;

    const update = () => {
      const viewport = window.visualViewport;
      const height = Math.round(viewport?.height || window.innerHeight);
      const width = Math.round(viewport?.width || window.innerWidth);
      const offsetTop = Math.round(viewport?.offsetTop || 0);
      const offsetLeft = Math.round(viewport?.offsetLeft || 0);
      root.style.setProperty("--vvh", `${height}px`);
      root.style.setProperty("--vvw", `${width}px`);
      root.style.setProperty("--vv-offset-top", `${offsetTop}px`);
      root.style.setProperty("--vv-offset-left", `${offsetLeft}px`);
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
    };
  }, []);

  return null;
}
