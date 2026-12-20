"use client";

import { useEffect, useState } from "react";
import { compressImageFile, formatBytes } from "@/lib/compress-image";
import { fieldClass, hintClass, labelClass } from "@/components/admin/ui";

export function ProjectImageField({
  name,
  fileName,
  clearName,
  label,
  hint,
  current,
  previewClass,
}: {
  name: string;
  fileName: string;
  clearName?: string;
  label: string;
  hint: string;
  current?: string;
  previewClass: string;
}) {
  const initial = current?.trim() ?? "";
  const [preview, setPreview] = useState(initial);
  const [cleared, setCleared] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPreview(current?.trim() ?? "");
    setCleared(false);
  }, [current]);

  return (
    <div className="grid gap-4 sm:grid-cols-[8rem_1fr] sm:items-start">
      {preview && !cleared ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt={`${label} preview`} className={previewClass} onError={() => setPreview("")} />
      ) : (
        <div className={`${previewClass} flex items-center justify-center bg-line text-xs text-muted`}>No image</div>
      )}
      <div className="grid gap-3">
        <input type="hidden" name={name} value={cleared ? "" : (current ?? "")} />
        {clearName ? <input type="hidden" name={clearName} value={cleared ? "1" : "0"} /> : null}
        <label className={labelClass}>
          {label}
          <input
            className={fieldClass}
            type="file"
            name={fileName}
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            disabled={busy}
            onChange={async (event) => {
              const input = event.currentTarget;
              const next = input.files?.[0];
              if (!next) {
                setStatus(null);
                setCleared(false);
                setPreview(current?.trim() ?? "");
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
                  window.alert("Could not get that image under 5 MB. Try a clearer, smaller file.");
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
                setCleared(false);
                setStatus(
                  result.compressed
                    ? `Optimized ${formatBytes(result.originalBytes)} → ${formatBytes(result.finalBytes)} for upload.`
                    : null,
                );
              } catch {
                input.value = "";
                setStatus(null);
                window.alert("Could not read that image. Use a JPG, PNG, or WebP.");
              } finally {
                setBusy(false);
              }
            }}
          />
          <span className={hintClass}>{hint}</span>
          {busy ? <span className={hintClass}>Optimizing…</span> : null}
          {status ? <span className={hintClass}>{status}</span> : null}
        </label>
        {clearName && (current || preview) && !cleared ? (
          <button
            type="button"
            className="justify-self-start text-sm text-muted underline-offset-2 hover:text-ink hover:underline"
            onClick={() => {
              setCleared(true);
              setPreview("");
              setStatus(null);
            }}
          >
            Remove image
          </button>
        ) : null}
      </div>
    </div>
  );
}
