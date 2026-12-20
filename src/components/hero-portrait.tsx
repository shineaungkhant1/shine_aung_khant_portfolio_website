"use client";

import { useEffect, useRef } from "react";
import { OrbitPortrait } from "@/components/orbit-portrait";

const FALLBACK = "/portrait.jpg";

export function HeroPortrait({
  src = FALLBACK,
  alt = "Portrait of Shine Aung Khant",
  caption,
}: {
  src?: string;
  alt?: string;
  caption?: string;
}) {
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const shift = Math.min(window.scrollY * 0.08, 36);
      node.style.translate = `0 ${shift}px`;
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <figure ref={frame} className="mx-auto w-full max-w-72 sm:max-w-xs lg:mx-0 lg:max-w-none">
      <OrbitPortrait src={src} alt={alt} size="hero" priority />
      {caption ? <figcaption className="mt-4 text-center text-sm text-muted lg:text-left">{caption}</figcaption> : null}
    </figure>
  );
}
