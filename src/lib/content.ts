import { cache } from "react";
import {
  certifications as staticCertifications,
  education as staticEducation,
  experience as staticExperience,
  profile as staticProfile,
  projects as staticProjects,
  type CertificationItem,
  type EducationItem,
  type ExperienceItem,
  type Profile,
  type Project,
} from "@/lib/data";

export const PORTFOLIO_CACHE_TAG = "portfolio";

async function readOr<T>(path: string, fallback: T): Promise<T> {
  const base = process.env.API_URL?.replace(/\/$/, "");
  if (!base) return fallback;

  try {
    const response = await fetch(`${base}${path}`, {
      next: { tags: [PORTFOLIO_CACHE_TAG], revalidate: 30 },
    });
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

function visible<T extends { active?: boolean }>(items: T[]) {
  return items.filter((item) => item.active !== false);
}

export const getProfile = cache(() => readOr<Profile>("/api/profile", staticProfile));
export const getProjects = cache(async () => visible(await readOr<Project[]>("/api/projects", staticProjects)));
export const getExperience = cache(async () =>
  visible(await readOr<ExperienceItem[]>("/api/experience", staticExperience)),
);
export const getEducation = cache(async () =>
  visible(await readOr<EducationItem[]>("/api/education", staticEducation)),
);
export const getCertifications = cache(async () =>
  visible(await readOr<CertificationItem[]>("/api/certifications", staticCertifications)),
);
