"use client";

import { usePathname } from "next/navigation";
import { OrbitPortrait } from "@/components/orbit-portrait";

export function PageOrbit({ src, alt }: { src: string; alt: string }) {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <div className="page-orbit mx-auto flex max-w-6xl items-center gap-4 px-4 pt-8 sm:px-5 sm:pt-10">
      <OrbitPortrait src={src} alt={alt} size="page" />
      <p className="text-xs tracking-[0.16em] text-muted uppercase">Shine Aung Khant</p>
    </div>
  );
}
