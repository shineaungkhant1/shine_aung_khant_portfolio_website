import Image from "next/image";
import { projectMedia } from "@/lib/data";

export function projectIconSrc(slug: string, icon?: string) {
  return icon?.trim() || projectMedia[slug]?.icon || "";
}

export function projectCoverSrc(slug: string, cover?: string) {
  return cover?.trim() || projectMedia[slug]?.cover || "";
}

export function ProjectIcon({
  slug,
  name,
  icon,
  size = 64,
}: {
  slug: string;
  name: string;
  icon?: string;
  size?: number;
}) {
  const src = projectIconSrc(slug, icon);
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className="app-icon inline-flex items-center justify-center rounded-[1.15rem] border border-line bg-card font-serif text-ink"
        style={{ width: size, height: size, fontSize: Math.max(18, Math.round(size * 0.38)) }}
      >
        {name.trim().slice(0, 1) || "A"}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} app icon`}
      width={size}
      height={size}
      className="app-icon rounded-[1.15rem] border border-line bg-white object-contain"
    />
  );
}

export function ProjectCover({ slug, name, cover }: { slug: string; name: string; cover?: string }) {
  const src = projectCoverSrc(slug, cover);
  if (!src) return null;

  return (
    <div className="media-in mt-8 overflow-hidden rounded-[1.6rem] border border-line bg-card">
      <Image
        src={src}
        alt={`${name} artwork from the app`}
        width={1400}
        height={900}
        className="max-h-72 w-full object-contain transition duration-500 hover:scale-[1.02] sm:max-h-[520px]"
      />
    </div>
  );
}
