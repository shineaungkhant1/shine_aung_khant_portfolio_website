"use client";

import { useEffect, useState } from "react";
import { fieldClass, hintClass, labelClass } from "@/components/admin/ui";

export function PhotoUploadField({ currentPhoto }: { currentPhoto?: string }) {
  const fallback = "/portrait.jpg";
  const [preview, setPreview] = useState(currentPhoto || fallback);

  useEffect(() => {
    setPreview(currentPhoto || fallback);
  }, [currentPhoto]);

  return (
    <div className="grid gap-4 sm:grid-cols-[8rem_1fr] sm:items-start">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={preview}
        alt="Profile portrait preview"
        className="aspect-[4/5] w-32 rounded-[1.2rem] object-cover object-[center_15%] bg-line"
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
            onChange={(event) => {
              const next = event.currentTarget.files?.[0];
              if (!next) {
                setPreview(currentPhoto || fallback);
                return;
              }
              const url = URL.createObjectURL(next);
              setPreview(url);
            }}
          />
          <span className={hintClass}>JPG, PNG, or WebP up to 5 MB. Preview updates before you save.</span>
        </label>
      </div>
    </div>
  );
}
