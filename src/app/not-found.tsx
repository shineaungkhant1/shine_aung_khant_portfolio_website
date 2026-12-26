import Link from "next/link";
import { BackgroundWash } from "@/components/background-wash";
import { OrbitPortrait } from "@/components/orbit-portrait";
import { Starfield } from "@/components/starfield";

export default function NotFound() {
  return (
    <>
      <BackgroundWash />
      <Starfield />
      <div className="site-content">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="header-orbit shrink-0">
              <OrbitPortrait size="mark" alt="" />
            </span>
            <span className="truncate font-serif text-base tracking-tight sm:text-lg">Shine Aung Khant</span>
          </Link>
        </div>
      </header>
      <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-4 py-16 sm:px-5">
        <div className="mb-6 w-[7.5rem]">
          <OrbitPortrait size="page" alt="" />
        </div>
        <p className="text-xs tracking-[0.16em] text-muted uppercase">404</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">This page is not on the site.</h1>
        <p className="mt-4 max-w-xl text-muted">The project may be hidden, or the link is out of date.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/work"
            className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm text-paper hover:bg-clay"
          >
            See the work
          </Link>
          <Link href="/" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm hover:border-ink">
            Back home
          </Link>
        </div>
      </div>
      </div>
    </>
  );
}
