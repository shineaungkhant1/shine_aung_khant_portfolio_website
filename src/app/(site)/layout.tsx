import { BackgroundWash } from "@/components/background-wash";
import { PageOrbit } from "@/components/page-orbit";
import { Starfield } from "@/components/starfield";
import { ResumePreview } from "@/components/resume-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VisitorTracker } from "@/components/visitor-tracker";
import { getProfile } from "@/lib/content";

export const revalidate = 30;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  return (
    <>
      <BackgroundWash />
      <Starfield />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-30 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <div className="site-content">
        <SiteHeader resumeHref={profile.resume || undefined} portrait={profile.photo || "/portrait.jpg"} />
        <PageOrbit src={profile.photo || "/portrait.jpg"} alt={`Portrait of ${profile.name}`} />
        <main id="content">{children}</main>
        <SiteFooter />
      </div>
      <ResumePreview />
      <VisitorTracker />
    </>
  );
}
