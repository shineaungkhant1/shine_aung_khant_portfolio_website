"use client";

export default function ProfileAdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-[1.4rem] border border-clay/35 bg-card p-6">
      <p className="font-serif text-2xl tracking-tight">Could not load profile</p>
      <p className="mt-2 text-sm text-muted">
        The save may have failed because the image was too large or the API was still waking up. Try a smaller
        JPG/WebP under 5 MB, then save again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-sm text-paper"
      >
        Try again
      </button>
    </div>
  );
}
