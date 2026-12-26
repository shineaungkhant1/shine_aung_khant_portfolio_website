import { cache } from "react";
import {
  certifications as staticCertifications,
  defaultCategories,
  education as staticEducation,
  experience as staticExperience,
  profile as staticProfile,
  projects as staticProjects,
  type CategoryItem,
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
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) {
      throw new Error(`Portfolio API returned ${response.status} for ${path}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    // During `next build`, keep seed data if the API is cold. At runtime, fail
    // the refresh so ISR keeps the last good page instead of republishing
    // projects the admin already hid.
    const building = process.env.NEXT_PHASE === "phase-production-build";
    if (process.env.NODE_ENV === "production" && !building) {
      throw error;
    }
    return fallback;
  }
}

function visible<T extends { active?: boolean }>(items: T[]) {
  return items.filter((item) => item.active !== false);
}

export const getProfile = cache(() => readOr<Profile>("/api/profile", staticProfile));
export const getProjects = cache(async () => visible(await readOr<Project[]>("/api/projects", staticProjects)));
export const getCategories = cache(() => readOr<CategoryItem[]>("/api/categories", defaultCategories));
export const getExperience = cache(async () =>
  visible(await readOr<ExperienceItem[]>("/api/experience", staticExperience)),
);
export const getEducation = cache(async () =>
  visible(await readOr<EducationItem[]>("/api/education", staticEducation)),
);
export const getCertifications = cache(async () =>
  visible(await readOr<CertificationItem[]>("/api/certifications", staticCertifications)),
);
