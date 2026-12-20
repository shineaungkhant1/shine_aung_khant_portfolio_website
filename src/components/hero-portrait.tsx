"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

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
  const [current, setCurrent] = useState(src || FALLBACK);
  const unoptimized = current.startsWith("/uploads/");

  useEffect(() => {
    setCurrent(src || FALLBACK);
  }, [src]);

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
      <div className="portrait-orbit media-in">
        <span className="orbit orbit-a" aria-hidden="true">
          <span className="orbit-dot" />
        </span>
        <span className="orbit orbit-b" aria-hidden="true">
          <span className="orbit-dot orbit-dot-moss" />
        </span>
        <span className="orbit-pulse" aria-hidden="true" />
        <div className="portrait-core">
          <Image
            src={current}
            alt={alt}
            fill
            priority
            unoptimized={unoptimized}
            sizes="(min-width: 1024px) 380px, 256px"
            className="object-cover object-[center_36%]"
            onError={() => {
              if (current !== FALLBACK) setCurrent(FALLBACK);
            }}
          />
        </div>
      </div>
      {caption ? <figcaption className="mt-4 text-center text-sm text-muted lg:text-left">{caption}</figcaption> : null}
    </figure>
  );
}
