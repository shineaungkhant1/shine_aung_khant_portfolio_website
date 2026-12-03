export default function SiteLoading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14" aria-busy="true" aria-live="polite">
      <div className="h-3 w-16 animate-pulse rounded bg-line" />
      <div className="mt-4 h-14 w-full max-w-xl animate-pulse rounded-xl bg-line" />
      <div className="mt-4 h-5 w-full max-w-2xl animate-pulse rounded bg-line" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-56 animate-pulse rounded-[1.4rem] border border-line bg-card" />
        ))}
      </div>
    </div>
  );
}
