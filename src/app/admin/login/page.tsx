import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { BackgroundWash } from "@/components/background-wash";
import { OrbitPortrait } from "@/components/orbit-portrait";
import { Starfield } from "@/components/starfield";
import { PendingField, SubmitButton } from "@/components/admin/submit-button";
import { fieldClass, labelClass, primaryClass } from "@/components/admin/ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { isAdmin } from "@/lib/admin-session";

function loginError(error: string) {
  if (error === "rate") {
    return "Too many attempts from this network. Wait about 15 minutes, then try again.";
  }
  if (error === "api") {
    return "The API is waking up (Render cold start). Wait 1–2 minutes, refresh this page, then try again.";
  }
  if (error === "config") return "Sign-in is not configured.";
  if (error === "session") return "This account is signed in on another device.";
  return "That password did not match.";
}

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

/** Allow enough time for Render free-tier cold starts during login. */
export const maxDuration = 60;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <>
      <BackgroundWash />
      <Starfield />
      <div className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between gap-2.5 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="admin-orbit shrink-0">
              <OrbitPortrait size="mark" alt="" />
            </span>
            <p className="font-serif text-base tracking-tight">Admin</p>
          </div>
          <ThemeToggle />
        </div>
      </div>
      <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-md flex-col justify-center px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-16">
        <div className="rounded-[1.8rem] border border-line bg-card/95 p-5 shadow-[0_24px_80px_-48px_rgba(28,25,21,0.55)] backdrop-blur-md sm:p-8">
          <div className="admin-orbit mb-4">
            <OrbitPortrait size="page" alt="" />
          </div>
          <p className="text-xs tracking-[0.16em] text-muted uppercase">Admin</p>
          <h1 className="mt-3 font-serif text-[1.85rem] tracking-tight sm:text-4xl">Sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Use the portfolio admin password to edit profile, projects, and career details.
          </p>
          {process.env.NODE_ENV === "production" ? null : (
            <p className="mt-3 text-sm text-muted">Local password is changeme until you set ADMIN_PASSWORD.</p>
          )}
          {error ? (
            <p role="alert" className="mt-5 rounded-2xl border border-clay/35 bg-[color-mix(in_srgb,var(--clay)_10%,var(--card))] px-4 py-3 text-sm text-clay">
              {loginError(error)}
            </p>
          ) : null}
          <form action={login} className="mt-7 grid gap-5">
            <label className={labelClass}>
              Password
              <PendingField
                className={fieldClass}
                type="password"
                name="password"
                required
                autoFocus
                autoComplete="current-password"
                placeholder="Enter admin password"
              />
            </label>
            <SubmitButton className={`${primaryClass} w-full`} pendingLabel="Signing in…">
              Continue
            </SubmitButton>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="transition hover:text-ink">
            ← Back to site
          </Link>
        </p>
      </main>
    </>
  );
}
