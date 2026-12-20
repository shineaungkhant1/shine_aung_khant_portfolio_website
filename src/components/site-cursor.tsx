"use client";

import { useEffect, useRef } from "react";

const TRAIL = 12;
const INTERACTIVE =
  "a, button, summary, label, select, [role='button'], [role='tab'], [data-resume-preview]";
const TEXT_FIELD =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]), textarea, [contenteditable="true"]';

type Point = { x: number; y: number };

export function SiteCursor() {
  const layer = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dots = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const root = document.documentElement;
    const host = layer.current;
    const arrowNode = arrow.current;
    const ringNode = ring.current;
    if (!host || !arrowNode || !ringNode) return;

    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let pointer: Point | null = null;
    let ringPos: Point = { x: 0, y: 0 };
    const trail: Point[] = [];
    let hover = false;
    let pressed = false;
    let text = false;
    let frame = 0;

    const setVisible = (next: boolean) => {
      host.style.opacity = next && !text ? "1" : "0";
      root.classList.toggle("has-site-cursor", next && !text);
    };

    const readTarget = (target: EventTarget | null) => {
      const node = target instanceof Element ? target : null;
      text = Boolean(node?.closest(TEXT_FIELD));
      hover = !text && Boolean(node?.closest(INTERACTIVE));
    };

    const paint = () => {
      if (!pointer) return;
      const scale = pressed ? 0.86 : hover ? 1.12 : 1;
      arrowNode.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) scale(${scale})`;
      ringNode.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${hover ? 1.55 : 1})`;
      ringNode.style.opacity = hover ? "0.95" : "0.55";
      dots.current.forEach((dot, index) => {
        if (!dot) return;
        const point = trail[index];
        if (!point) {
          dot.style.opacity = "0";
          return;
        }
        const fade = 1 - index / TRAIL;
        dot.style.opacity = String(0.7 * fade);
        dot.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) scale(${0.35 + 0.65 * fade})`;
      });
    };

    const tick = () => {
      frame = 0;
      if (!pointer) return;
      ringPos.x += (pointer.x - ringPos.x) * 0.22;
      ringPos.y += (pointer.y - ringPos.y) * 0.22;
      let moving = Math.hypot(pointer.x - ringPos.x, pointer.y - ringPos.y) > 0.3;
      for (let i = 0; i < TRAIL; i += 1) {
        const lead = i === 0 ? pointer : trail[i - 1];
        const current = trail[i] ?? { ...lead };
        current.x += (lead.x - current.x) * 0.16;
        current.y += (lead.y - current.y) * 0.16;
        trail[i] = current;
        if (Math.hypot(lead.x - current.x, lead.y - current.y) > 0.3) moving = true;
      }
      paint();
      if (moving) frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent | MouseEvent) => {
      if ("pointerType" in event && event.pointerType && event.pointerType !== "mouse") return;
      const next = { x: event.clientX, y: event.clientY };
      if (!pointer) ringPos = { ...next };
      pointer = next;
      readTarget(document.elementFromPoint(next.x, next.y) ?? event.target);
      setVisible(true);
      paint();
      start();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pressed = true;
      paint();
    };

    const onPointerUp = () => {
      pressed = false;
      paint();
    };

    const onScroll = () => {
      if (!pointer) return;
      readTarget(document.elementFromPoint(pointer.x, pointer.y));
      paint();
    };

    const onLeave = () => setVisible(false);

    const onTouch = () => {
      setVisible(false);
      root.classList.remove("has-site-cursor");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true, capture: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onPointerDown, { capture: true });
    window.addEventListener("pointerup", onPointerUp, { capture: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onPointerMove);

    return () => {
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("mousemove", onPointerMove, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("touchstart", onTouch);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onPointerMove);
      root.classList.remove("has-site-cursor");
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layer} className="site-cursor" aria-hidden="true">
      {Array.from({ length: TRAIL }, (_, index) => (
        <span
          key={index}
          ref={(node) => {
            dots.current[index] = node;
          }}
          className={`site-cursor-dot ${index % 3 === 1 ? "is-clay" : index % 3 === 2 ? "is-moss" : ""}`}
        />
      ))}
      <div ref={ring} className="site-cursor-ring" />
      <div ref={arrow} className="site-cursor-arrow">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M3.2 2.4 3.4 19.2 8.1 15.1 11.2 22.1 14.4 20.7 11.2 13.6 18.6 13.4Z"
            fill="currentColor"
            stroke="var(--paper)"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
