import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackgroundWash } from "@/components/background-wash";
import { OrbitPortrait } from "@/components/orbit-portrait";
import { Starfield } from "@/components/starfield";
import { AdminMobileBar } from "@/components/admin/admin-mobile-bar";
import { AdminNav } from "@/components/admin/admin-nav";
import { SubmitButton } from "@/components/admin/submit-button";
import { ghostClass } from "@/components/admin/ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/app/admin/actions";
import { isAdmin } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/education", label: "Education" },
  { href: "/admin/certifications", label: "Certificates" },
  { href: "/admin/security", label: "Security" },
];

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <>
      <BackgroundWash />
      <Starfield />
      <AdminMobileBar links={links} />
      <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-5 sm:px-5 md:py-10">
        <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="hidden min-w-0 md:sticky md:top-8 md:block md:self-start">
            <div className="rounded-[1.6rem] border border-line bg-card/90 p-5 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="admin-orbit shrink-0">
                  <OrbitPortrait size="mark" alt="" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs tracking-[0.16em] text-muted uppercase">Admin</p>
                  <p className="mt-1 font-serif text-2xl tracking-tight">Portfolio</p>
                  <p className="mt-2 text-sm text-muted">Edit the live site content.</p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <ThemeToggle />
              </div>

              <div className="mt-5 border-t border-line pt-5">
                <AdminNav links={links} />
              </div>

              <div className="mt-5 grid gap-2 border-t border-line pt-5">
                <Link href="/" className={ghostClass} target="_blank" rel="noreferrer">
                  View site ↗
                </Link>
                <form action={logout}>
                  <SubmitButton className={`${ghostClass} w-full justify-start px-3.5`} pendingLabel="Signing out…">
                    Log out
                  </SubmitButton>
                </form>
              </div>
            </div>
          </aside>

          <main className="admin-main min-w-0 pb-[max(2.5rem,env(safe-area-inset-bottom))]">{children}</main>
        </div>
      </div>
    </>
  );
}
