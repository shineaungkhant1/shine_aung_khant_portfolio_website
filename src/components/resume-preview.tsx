"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowIcon, DownloadIcon } from "@/components/icons";
import { renderResumePdf, revokeResumePages, type ResumePage } from "@/lib/render-resume-pdf";

const FLIP_MS = 780;
const DEFAULT_RESUME = "/Shine-Aung-Khant-Resume.pdf";

function PageFace({
  page,
  interactive,
}: {
  page: ResumePage;
  interactive?: boolean;
}) {
  return (
    <div className="resume-face relative max-h-full">
      <div aria-hidden="true" className="absolute inset-x-3 top-2 -bottom-2 rounded-sm bg-white/55 shadow-lg" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={page.src}
        alt=""
        draggable={false}
        className="relative block h-auto max-h-[calc(var(--vvh,100dvh)-9rem)] w-auto max-w-full rounded-sm bg-white object-contain shadow-2xl"
      />
      {interactive
        ? page.links.map((link, linkIndex) => (
            <a
              key={`${link.href}-${linkIndex}`}
              href={link.href}
              aria-label={link.label}
              className="resume-hotspot absolute z-10"
              style={{ left: link.left, top: link.top, width: link.width, height: link.height }}
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            />
          ))
        : null}
    </div>
  );
}

export function ResumePreview() {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [index, setIndex] = useState(0);
  const [fromIndex, setFromIndex] = useState(0);
  const [direction, setDirection] = useState<"enter" | "next" | "prev">("enter");
  const [flipping, setFlipping] = useState(false);
  const [downloadHref, setDownloadHref] = useState(DEFAULT_RESUME);
  const [pages, setPages] = useState<ResumePage[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const flipTimer = useRef<number | null>(null);
  const pagesRef = useRef<ResumePage[]>([]);
  const cacheRef = useRef(new Map<string, ResumePage[]>());
  const loadId = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showResume = useCallback(async (href: string) => {
    const requestId = loadId.current + 1;
    loadId.current = requestId;
    setDownloadHref(href);
    setIndex(0);
    setFromIndex(0);
    setDirection("enter");
    setFlipping(false);

    const cached = cacheRef.current.get(href);
    if (cached) {
      pagesRef.current = cached;
      setPages(cached);
      setStatus("ready");
      return;
    }

    pagesRef.current = [];
    setPages([]);
    setStatus("loading");
    try {
      const rendered = await renderResumePdf(href);
      if (loadId.current !== requestId) {
        revokeResumePages(rendered);
        return;
      }
      cacheRef.current.set(href, rendered);
      pagesRef.current = rendered;
      setPages(rendered);
      setStatus("ready");
    } catch {
      if (loadId.current !== requestId) return;
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const trigger = (event.target as Element | null)?.closest("[data-resume-preview]");
      if (!trigger) return;
      const href = trigger.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      setOpen(true);
      void showResume(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [showResume]);

  const close = useCallback(() => {
    setShown(false);
    window.setTimeout(() => setOpen(false), 420);
  }, []);

  const turn = useCallback((step: number) => {
    if (flipping) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIndex((current) => {
      const last = Math.max(0, pagesRef.current.length - 1);
      const next = Math.min(last, Math.max(0, current + step));
      if (next === current) return current;
      setFromIndex(current);
      setDirection(step > 0 ? "next" : "prev");
      if (reduce) {
        setFlipping(false);
        return next;
      }
      setFlipping(true);
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => {
        setFlipping(false);
        flipTimer.current = null;
      }, FLIP_MS);
      return next;
    });
  }, [flipping]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => setShown(true));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") turn(1);
      if (event.key === "ArrowLeft") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [close, open, turn]);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      for (const cached of cache.values()) {
        revokeResumePages(cached);
      }
      cache.clear();
    };
  }, []);

  if (!mounted || !open) return null;

  const current = pages[index];
  const outgoing = pages[fromIndex];
  const showFlip = Boolean(current && outgoing && flipping && direction !== "enter" && fromIndex !== index);
  const pageCount = pages.length;

  return createPortal(
    <div className="resume-overlay">
      <button
        type="button"
        aria-label="Close resume preview"
        className={`resume-backdrop absolute inset-0 bg-ink/85 ${shown ? "is-in" : ""}`}
        onClick={close}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex h-full max-h-full w-full flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] outline-none sm:px-8"
      >
        <div className={`flex w-full shrink-0 items-center justify-between text-paper ${shown ? "resume-backdrop is-in" : "resume-backdrop"}`}>
          <p id={titleId} className="font-serif text-2xl tracking-tight">
            Resume
          </p>
          <button type="button" onClick={close} className="press h-10 rounded-full px-3 text-sm hover:text-clay">
            Close
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden py-4">
          <div className={`resume-sheet relative flex h-full max-h-full max-w-full items-center justify-center ${shown ? "is-in" : ""}`}>
            {status === "ready" && current ? (
              <div className={`resume-stage ${showFlip ? `is-flipping is-${direction}` : ""}`} aria-live="polite">
                <div className="resume-page-under" aria-hidden={showFlip ? true : undefined}>
                  <PageFace page={current} interactive={!showFlip} />
                </div>
                {showFlip && outgoing ? (
                  <div className="resume-page-leaf" aria-hidden="true">
                    <div className="resume-page-leaf-front">
                      <PageFace page={outgoing} />
                    </div>
                    <div className="resume-page-leaf-back" />
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="max-w-sm px-4 text-center text-sm text-paper" role={status === "error" ? "alert" : "status"}>
                {status === "error"
                  ? "The resume preview could not be opened. You can still download the PDF."
                  : "Opening resume…"}
              </p>
            )}
          </div>
        </div>
        <div className={`flex w-full shrink-0 flex-wrap items-center justify-between gap-3 ${shown ? "resume-backdrop is-in" : "resume-backdrop"}`}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => turn(-1)}
              disabled={status !== "ready" || index === 0 || flipping}
              className="press inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm text-paper hover:text-clay disabled:opacity-40"
            >
              <ArrowIcon direction="left" />
              Previous
            </button>
            <p className="text-sm text-paper/80">
              {status === "ready" ? `${index + 1} / ${pageCount}` : "—"}
            </p>
            <button
              type="button"
              onClick={() => turn(1)}
              disabled={status !== "ready" || index >= pageCount - 1 || flipping}
              className="press inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm text-paper hover:text-clay disabled:opacity-40"
            >
              Next
              <ArrowIcon />
            </button>
          </div>
          <a
            href={downloadHref}
            download="Shine-Aung-Khant-Resume.pdf"
            className="press inline-flex h-11 items-center gap-2 rounded-full bg-paper px-5 text-sm whitespace-nowrap text-ink hover:bg-clay hover:text-paper"
          >
            <DownloadIcon />
            Download
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}
