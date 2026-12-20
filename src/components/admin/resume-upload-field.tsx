"use client";

import { useRef, useState } from "react";
import { fieldClass, hintClass, labelClass } from "@/components/admin/ui";

export function ResumeUploadField({ currentResume }: { currentResume?: string | null }) {
  const hasResume = Boolean(currentResume && currentResume.trim());
  const [clear, setClear] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="grid gap-4">
      <input type="hidden" name="resume" value={clear ? "" : (currentResume ?? "")} />
      <input type="hidden" name="clearResume" value={clear ? "1" : ""} />

      <div className="rounded-2xl border border-line bg-paper px-4 py-3">
        {hasResume && !clear ? (
          <p className="text-sm break-all">
            Current resume:{" "}
            <a
              href={currentResume!}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-clay underline-offset-2 hover:underline"
            >
              {currentResume}
            </a>
          </p>
        ) : (
          <p className="text-sm text-muted">{clear ? "Resume will be removed when you save." : "No resume on file."}</p>
        )}
        {fileName ? <p className="mt-1 text-sm text-muted">Ready to upload: {fileName}</p> : null}
      </div>

      <label className={labelClass}>
        Upload new PDF
        <input
          ref={fileRef}
          className={fieldClass}
          type="file"
          name="resumeFile"
          accept="application/pdf,.pdf"
          disabled={clear}
          onChange={(event) => {
            const next = event.currentTarget.files?.[0];
            setFileName(next?.name ?? null);
            if (next) setClear(false);
          }}
        />
        <span className={hintClass}>PDF up to 5 MB. Replaces the current resume when you save.</span>
      </label>

      {hasResume ? (
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={clear}
            onChange={(event) => {
              const checked = event.currentTarget.checked;
              setClear(checked);
              if (checked) {
                setFileName(null);
                if (fileRef.current) fileRef.current.value = "";
              }
            }}
          />
          <span>
            <span className="font-medium text-ink">Remove current resume</span>
            <span className="mt-1 block text-muted">Hides resume links on the public site after save.</span>
          </span>
        </label>
      ) : null}
    </div>
  );
}
