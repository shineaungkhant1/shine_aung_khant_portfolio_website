import Link from "next/link";
import { ContactSection } from "@/components/contact-section";
import { HeroPortrait } from "@/components/hero-portrait";
import { HeroScroll } from "@/components/hero-scroll";
import { ArrowIcon, DownloadIcon } from "@/components/icons";
import { ProjectCard } from "@/components/project-card";
import { getProfile, getProjects } from "@/lib/content";

export default async function HomePage() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);
  const featured = projects.filter((project) => project.featured && project.active !== false);
  const selected = featured.length > 0 ? featured : projects.slice(0, 4);
  const onAStore = projects.filter((project) => project.appStore || project.playStore).length;
  const portrait = profile.photo || "/portrait.jpg";
  const portraitCaption = `${profile.role} · ${profile.location}`;

  return (
    <>
      <HeroScroll>
        <div>
          <p className="enter text-xs tracking-[0.18em] text-muted uppercase">
            {profile.role} · {profile.location}
          </p>
          <h1 className="enter enter-1 shimmer-name mt-4 max-w-full font-serif text-[clamp(2.35rem,11vw,6.4rem)] leading-[1.05] tracking-tight break-words">
            Shine
            <br />
            Aung Khant
          </h1>
          <p className="enter enter-2 mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{profile.summary}</p>
          <div className="enter enter-3 mt-8 flex flex-wrap gap-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <Link
              href="/work"
              className="press inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm whitespace-nowrap text-paper hover:bg-clay"
            >
              See the work
              <ArrowIcon />
            </Link>
            <a
              href={profile.emailHref}
              target="_blank"
              rel="noreferrer"
              className="press inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-line px-5 text-sm whitespace-nowrap hover:border-ink"
            >
              Email me
            </a>
            {profile.resume ? (
              <a
                href={profile.resume}
                data-resume-preview
                className="press inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line px-5 text-sm whitespace-nowrap hover:border-ink"
              >
                <DownloadIcon />
                View resume
              </a>
            ) : null}
          </div>
        </div>
        <div className="enter enter-4">
          <HeroPortrait src={portrait} alt={`Portrait of ${profile.name}`} caption={portraitCaption} />
        </div>
      </HeroScroll>

      <section id="work" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div>
              <p className="text-xs tracking-[0.16em] text-muted uppercase">Selected work</p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Apps people can download</h2>
              <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">
                Featured releases from the full catalog. Open a project for the case study, or browse every app.
              </p>
            </div>
            <Link href="/work" className="inline-flex shrink-0 items-center gap-1.5 text-sm text-clay">
              All projects
              <ArrowIcon />
            </Link>
          </div>
          {selected.length === 0 ? (
            <p className="mt-8 text-muted">Projects will appear here once they are published.</p>
          ) : (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {selected.map((project, index) => (
                <li key={project.slug} className={`reveal ${index === 0 ? "sm:col-span-2" : ""}`}>
                  <ProjectCard project={project} featured={index === 0} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="reveal border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:gap-10 sm:px-5 sm:py-16">
          <div>
            <p className="font-serif text-4xl tracking-tight sm:text-5xl">{projects.length}</p>
            <p className="mt-2 text-muted">Flutter apps in this portfolio, from streaming to campus tools.</p>
          </div>
          <div>
            <p className="font-serif text-4xl tracking-tight sm:text-5xl">{onAStore}</p>
            <p className="mt-2 text-muted">of them are on the App Store, Google Play, or both.</p>
          </div>
          {profile.resume ? (
            <div>
              <a
                href={profile.resume}
                data-resume-preview
                className="font-serif text-4xl tracking-tight transition-colors duration-200 hover:text-clay sm:text-5xl"
              >
                Resume
              </a>
              <p className="mt-2 text-muted">Open it first, then download if you want to send it.</p>
            </div>
          ) : (
            <div>
              <p className="font-serif text-4xl tracking-tight sm:text-5xl">Store-ready</p>
              <p className="mt-2 text-muted">Built for App Store and Google Play release quality.</p>
            </div>
          )}
        </div>
      </section>

      <ContactSection />
    </>
  );
}
