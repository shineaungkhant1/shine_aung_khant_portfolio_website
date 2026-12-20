"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const FALLBACK = "/portrait.jpg";

export function OrbitPortrait({
  src = FALLBACK,
  alt = "Portrait of Shine Aung Khant",
  size = "hero",
  priority = false,
}: {
  src?: string;
  alt?: string;
  size?: "hero" | "page" | "mark";
  priority?: boolean;
}) {
  const [current, setCurrent] = useState(src || FALLBACK);
  const unoptimized = current.startsWith("/uploads/");

  useEffect(() => {
    setCurrent(src || FALLBACK);
  }, [src]);

  return (
    <div className={`portrait-orbit portrait-orbit-${size} media-in`}>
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
          priority={priority}
          unoptimized={unoptimized}
          sizes={size === "hero" ? "(min-width: 1024px) 380px, 256px" : size === "page" ? "160px" : "40px"}
          className="object-cover object-[center_36%]"
          onError={() => {
            if (current !== FALLBACK) setCurrent(FALLBACK);
          }}
        />
      </div>
    </div>
  );
}
