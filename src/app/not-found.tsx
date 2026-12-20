import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-5 py-16">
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
  );
}
