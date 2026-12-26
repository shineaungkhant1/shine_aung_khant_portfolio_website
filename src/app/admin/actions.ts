"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import {
  clearTokenCookies,
  readDeviceId,
  readRefreshToken,
  setDeviceCookie,
  setTokenCookies,
  isAdmin,
} from "@/lib/admin-session";
import {
  ApiError,
  apiDelete,
  apiGet,
  apiPublic,
  apiSend,
  apiUpload,
  type ApiCertification,
  type ApiEducation,
  type ApiExperience,
  type ApiProject,
} from "@/lib/portfolio-api";

export async function createCategory(formData: FormData) {
  await attempt("/admin/categories", () => apiSend("/api/categories", "POST", { name: text(formData, "name") }));
}

export async function deleteCategory(formData: FormData) {
  await attempt("/admin/categories", () => apiDelete(`/api/categories/${text(formData, "id")}`));
}

function message(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) {
    const text = error.message.toLowerCase();
    if (text.includes("body") && (text.includes("1mb") || text.includes("limit") || text.includes("large"))) {
      return "That image is too large. Use a JPG/PNG/WebP under 5 MB.";
    }
    return error.message.slice(0, 180);
  }
  return "Could not save that change.";
}

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

function refreshPublicSite() {
  updateTag("portfolio");
  revalidatePath("/", "layout");
  revalidatePath("/work");
  revalidatePath("/work/[slug]", "page");
  revalidatePath("/about");
}

async function attempt(path: string, action: () => Promise<void>) {
  await requireAdmin();
  try {
    await action();
    refreshPublicSite();
  } catch (error) {
    unstable_rethrow(error);
    redirect(`${path}?error=${encodeURIComponent(message(error))}`);
  }
  redirect(`${path}?saved=1`);
}

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function lines(formData: FormData, name: string) {
  return text(formData, name)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function file(formData: FormData, name: string) {
  const value = formData.get(name);
  // Server Actions may return File/Blob across realms where `instanceof File` fails.
  if (!value || typeof value === "string") return null;
  const blob = value as Blob;
  if (typeof blob.size !== "number" || blob.size <= 0) return null;
  return blob as File;
}

function lockedOut(error: unknown) {
  return error instanceof ApiError
    && error.status === 429
    && error.message.toLowerCase().includes("too many attempts");
}

function transientApiFailure(error: unknown) {
  if (!(error instanceof ApiError) || error.status == null) return true;
  if (lockedOut(error)) return false;
  return error.status === 429 || error.status === 502 || error.status === 503 || error.status === 504;
}

async function loginWithRetry(password: string, deviceId: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await apiPublic<{ accessToken: string; refreshToken: string }>(
        "/api/auth/login",
        "POST",
        {
          username: process.env.API_USERNAME ?? "admin",
          password,
          deviceId,
        },
        attempt === 0 ? 45_000 : 12_000,
      );
    } catch (error) {
      unstable_rethrow(error);
      lastError = error;
      if (!transientApiFailure(error) || attempt === 2) break;
      await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
    }
  }
  throw lastError;
}

export async function login(formData: FormData) {
  const password = text(formData, "password");
  const deviceId = await readDeviceId();
  try {
    const tokens = await loginWithRetry(password, deviceId);
    await setDeviceCookie(deviceId);
    await setTokenCookies(tokens.accessToken, tokens.refreshToken);
  } catch (error) {
    unstable_rethrow(error);
    if (lockedOut(error)) {
      redirect("/admin/login?error=rate");
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/admin/login?error=1");
    }
    if (error instanceof ApiError && (error.status === 429 || error.status === 502 || error.status === 503 || error.status === 504)) {
      redirect("/admin/login?error=api");
    }
    redirect("/admin/login?error=api");
  }
  redirect("/admin");
}

export async function logout() {
  const refreshToken = await readRefreshToken();
  try {
    await apiPublic("/api/auth/logout", "POST", refreshToken ? { refreshToken } : {});
  } catch {
    // The local cookies are still cleared below.
  }
  await clearTokenCookies();
  redirect("/admin/login");
}

export async function saveProfile(formData: FormData) {
  await attempt("/admin/profile", async () => {
    const uploadedPhoto = file(formData, "photoFile");
    const photo = uploadedPhoto
      ? (await apiUpload(uploadedPhoto, "photo")).url
      : text(formData, "photo") || undefined;

    const clearResume = text(formData, "clearResume") === "1";
    const uploadedResume = file(formData, "resumeFile");
    let resume: string | undefined;
    if (clearResume && !uploadedResume) {
      resume = undefined;
    } else if (uploadedResume) {
      resume = (await apiUpload(uploadedResume, "resume")).url;
    } else {
      resume = text(formData, "resume") || undefined;
    }

    await apiSend("/api/profile", "PUT", {
      name: text(formData, "name"),
      role: text(formData, "role"),
      location: text(formData, "location"),
      origin: text(formData, "origin"),
      email: text(formData, "email"),
      emailHref: text(formData, "emailHref"),
      phone: text(formData, "phone"),
      phoneHref: text(formData, "phoneHref"),
      linkedin: text(formData, "linkedin"),
      github: text(formData, "github"),
      resume,
      photo,
      summary: text(formData, "summary"),
    });
  });
}

async function projectBody(formData: FormData) {
  const uploadedIcon = file(formData, "iconFile");
  const uploadedCover = file(formData, "coverFile");
  const clearCover = text(formData, "clearCover") === "1";
  const icon = uploadedIcon ? (await apiUpload(uploadedIcon, "project")).url : text(formData, "icon") || undefined;
  let cover: string | undefined;
  if (clearCover && !uploadedCover) {
    cover = undefined;
  } else if (uploadedCover) {
    cover = (await apiUpload(uploadedCover, "project")).url;
  } else {
    cover = text(formData, "cover") || undefined;
  }

  return {
    slug: text(formData, "slug"),
    name: text(formData, "name"),
    category: text(formData, "category"),
    org: text(formData, "org"),
    period: text(formData, "period"),
    summary: text(formData, "summary"),
    outcome: text(formData, "outcome"),
    points: lines(formData, "points"),
    stack: lines(formData, "stack"),
    appStore: text(formData, "appStore"),
    playStore: text(formData, "playStore"),
    icon: icon ?? "",
    cover: cover ?? "",
    featured: checked(formData, "featured"),
    active: checked(formData, "active"),
  };
}

export async function createProject(formData: FormData) {
  await requireAdmin();
  try {
    const project = await apiSend<ApiProject>("/api/projects", "POST", await projectBody(formData));
    refreshPublicSite();
    redirect(`/admin/projects/${project.slug}?saved=1`);
  } catch (error) {
    unstable_rethrow(error);
    redirect(`/admin/projects/new?error=${encodeURIComponent(message(error))}`);
  }
}

export async function updateProject(formData: FormData) {
  const slug = text(formData, "originalSlug");
  await requireAdmin();
  try {
    const project = await apiSend<ApiProject>(`/api/projects/${slug}`, "PUT", await projectBody(formData));
    refreshPublicSite();
    redirect(`/admin/projects/${project.slug}?saved=1`);
  } catch (error) {
    unstable_rethrow(error);
    redirect(`/admin/projects/${slug}?error=${encodeURIComponent(message(error))}`);
  }
}

export async function toggleProjectActive(slug: string, active: boolean) {
  if (!(await isAdmin())) return { ok: false as const, error: "Unauthorized" };
  try {
    const project = await apiGet<ApiProject>(`/api/projects/${slug}`);
    await apiSend(`/api/projects/${slug}`, "PUT", {
      slug: project.slug,
      name: project.name,
      category: project.category,
      org: project.org,
      period: project.period,
      summary: project.summary,
      outcome: project.outcome ?? "",
      points: project.points,
      stack: project.stack,
      appStore: project.appStore ?? "",
      playStore: project.playStore ?? "",
      icon: project.icon ?? "",
      cover: project.cover ?? "",
      featured: Boolean(project.featured),
      active,
    });
    refreshPublicSite();
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: message(error) };
  }
}

export async function deleteProject(formData: FormData) {
  const slug = text(formData, "slug");
  await attempt("/admin/projects", () => apiDelete(`/api/projects/${slug}`));
}

export async function createExperience(formData: FormData) {
  await attempt("/admin/experience", () =>
    apiSend("/api/experience", "POST", {
      role: text(formData, "role"),
      org: text(formData, "org"),
      place: text(formData, "place"),
      period: text(formData, "period"),
      points: lines(formData, "points"),
      active: checked(formData, "active"),
    }),
  );
}

export async function updateExperience(formData: FormData) {
  const id = text(formData, "id");
  await attempt("/admin/experience", () =>
    apiSend(`/api/experience/${id}`, "PUT", {
      role: text(formData, "role"),
      org: text(formData, "org"),
      place: text(formData, "place"),
      period: text(formData, "period"),
      points: lines(formData, "points"),
      active: checked(formData, "active"),
    }),
  );
}

export async function deleteExperience(formData: FormData) {
  await attempt("/admin/experience", () => apiDelete(`/api/experience/${text(formData, "id")}`));
}

export async function toggleExperienceActive(id: string, active: boolean) {
  if (!(await isAdmin())) return { ok: false as const, error: "Unauthorized" };
  try {
    const items = await apiGet<ApiExperience[]>("/api/experience");
    const item = items.find((entry) => String(entry.id) === id);
    if (!item) throw new ApiError("Experience not found", 404);
    await apiSend(`/api/experience/${id}`, "PUT", {
      role: item.role,
      org: item.org,
      place: item.place,
      period: item.period,
      points: item.points,
      active,
    });
    refreshPublicSite();
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: message(error) };
  }
}

export async function createEducation(formData: FormData) {
  await attempt("/admin/education", () =>
    apiSend("/api/education", "POST", {
      title: text(formData, "title"),
      org: text(formData, "org"),
      period: text(formData, "period"),
      active: checked(formData, "active"),
    }),
  );
}

export async function updateEducation(formData: FormData) {
  const id = text(formData, "id");
  await attempt("/admin/education", () =>
    apiSend(`/api/education/${id}`, "PUT", {
      title: text(formData, "title"),
      org: text(formData, "org"),
      period: text(formData, "period"),
      active: checked(formData, "active"),
    }),
  );
}

export async function deleteEducation(formData: FormData) {
  await attempt("/admin/education", () => apiDelete(`/api/education/${text(formData, "id")}`));
}

export async function toggleEducationActive(id: string, active: boolean) {
  if (!(await isAdmin())) return { ok: false as const, error: "Unauthorized" };
  try {
    const items = await apiGet<ApiEducation[]>("/api/education");
    const item = items.find((entry) => String(entry.id) === id);
    if (!item) throw new ApiError("Education not found", 404);
    await apiSend(`/api/education/${id}`, "PUT", {
      title: item.title,
      org: item.org,
      period: item.period,
      active,
    });
    refreshPublicSite();
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: message(error) };
  }
}

async function certificationHref(formData: FormData) {
  const uploaded = file(formData, "certificateFile");
  if (uploaded) {
    return (await apiUpload(uploaded, "certificate")).url;
  }
  return text(formData, "href") || text(formData, "currentHref");
}

export async function createCertification(formData: FormData) {
  await attempt("/admin/certifications", async () => {
    const href = await certificationHref(formData);
    if (!href) {
      throw new ApiError("Add a certificate file or an https link.");
    }
    await apiSend("/api/certifications", "POST", {
      title: text(formData, "title"),
      href,
      active: checked(formData, "active"),
    });
  });
}

export async function updateCertification(formData: FormData) {
  const id = text(formData, "id");
  await attempt("/admin/certifications", async () => {
    const href = await certificationHref(formData);
    if (!href) {
      throw new ApiError("Add a certificate file or an https link.");
    }
    await apiSend(`/api/certifications/${id}`, "PUT", {
      title: text(formData, "title"),
      href,
      active: checked(formData, "active"),
    });
  });
}

export async function deleteCertification(formData: FormData) {
  await attempt("/admin/certifications", () => apiDelete(`/api/certifications/${text(formData, "id")}`));
}

export async function toggleCertificationActive(id: string, active: boolean) {
  if (!(await isAdmin())) return { ok: false as const, error: "Unauthorized" };
  try {
    const items = await apiGet<ApiCertification[]>("/api/certifications");
    const item = items.find((entry) => String(entry.id) === id);
    if (!item) throw new ApiError("Certification not found", 404);
    await apiSend(`/api/certifications/${id}`, "PUT", {
      title: item.title,
      href: item.href,
      active,
    });
    refreshPublicSite();
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: message(error) };
  }
}
