"use client";

import { useEffect, useState } from "react";
import { compressImageFile, formatBytes } from "@/lib/compress-image";
import { fieldClass, hintClass, labelClass } from "@/components/admin/ui";

export function PhotoUploadField({ currentPhoto }: { currentPhoto?: string }) {
  const fallback = "/portrait.jpg";
  const initial = currentPhoto && currentPhoto.trim() ? currentPhoto : fallback;
  const [preview, setPreview] = useState(initial);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPreview(currentPhoto && currentPhoto.trim() ? currentPhoto : fallback);
  }, [currentPhoto]);

  return (
    <div className="grid gap-4 sm:grid-cols-[8rem_1fr] sm:items-start">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={preview}
        alt="Profile portrait preview"
        className="aspect-[4/5] w-32 rounded-[1.2rem] object-cover object-[center_15%] bg-line"
        onError={() => setPreview(fallback)}
      />
      <div className="grid gap-4">
        <input type="hidden" name="photo" value={currentPhoto ?? ""} />
        <label className={labelClass}>
          Upload new photo
          <input
            className={fieldClass}
            type="file"
            name="photoFile"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            disabled={busy}
            onChange={async (event) => {
              const input = event.currentTarget;
              const next = input.files?.[0];
              if (!next) {
                setStatus(null);
                setPreview(currentPhoto && currentPhoto.trim() ? currentPhoto : fallback);
                return;
              }

              setBusy(true);
              setStatus("Preparing image…");
              try {
                const result = await compressImageFile(next, {
                  maxBytes: 1_500_000,
                  maxEdge: 1920,
                });

                if (result.finalBytes > 5 * 1024 * 1024) {
                  input.value = "";
                  setStatus(null);
                  setPreview(currentPhoto && currentPhoto.trim() ? currentPhoto : fallback);
                  window.alert("Could not get that image under 5 MB. Try a clearer, smaller photo.");
                  return;
                }

                const transfer = new DataTransfer();
                transfer.items.add(result.file);
                input.files = transfer.files;

                const url = URL.createObjectURL(result.file);
                setPreview((previous) => {
                  if (previous.startsWith("blob:")) URL.revokeObjectURL(previous);
                  return url;
                });

                setStatus(
                  result.compressed
                    ? `Optimized ${formatBytes(result.originalBytes)} → ${formatBytes(result.finalBytes)} for upload.`
                    : null,
                );
              } catch {
                input.value = "";
                setStatus(null);
                setPreview(currentPhoto && currentPhoto.trim() ? currentPhoto : fallback);
                window.alert("Could not read that image. Use a JPG, PNG, or WebP.");
              } finally {
                setBusy(false);
              }
            }}
          />
          <span className={hintClass}>
            JPG, PNG, or WebP. Large photos are resized automatically. Uploads are stored in the database so they
            survive API redeploys.
          </span>
          {busy ? <span className={hintClass}>Optimizing…</span> : null}
          {status ? <span className={hintClass}>{status}</span> : null}
        </label>
      </div>
    </div>
  );
}
