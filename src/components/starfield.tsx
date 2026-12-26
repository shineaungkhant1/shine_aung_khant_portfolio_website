"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  a: number;
  twinkle: number;
  drift: number;
  hue: number;
};

type Shot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

function themeColors() {
  const dark = document.documentElement.dataset.theme === "dark";
  return dark
    ? {
        star: "244, 239, 230",
        accent: "240, 164, 140",
        moss: "157, 207, 180",
        arc: "240, 164, 140",
        base: 0.72,
      }
    : {
        star: "90, 72, 56",
        accent: "141, 59, 36",
        moss: "28, 70, 52",
        arc: "141, 59, 36",
        base: 0.38,
      };
}

export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shots: Shot[] = [];
    let frame = 0;
    let lastShot = 0;
    let colors = themeColors();
    const pointer = { x: 0.5, y: 0.4 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = window.visualViewport;
      width = Math.max(1, Math.round(viewport?.width || document.documentElement.clientWidth));
      height = Math.max(1, Math.round(viewport?.height || document.documentElement.clientHeight));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(160, Math.max(70, (width * height) / 14000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.3,
        a: Math.random(),
        twinkle: 0.008 + Math.random() * 0.02,
        drift: 0.04 + Math.random() * 0.12,
        hue: Math.random(),
      }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const ox = (pointer.x - 0.5) * 18;
      const oy = (pointer.y - 0.5) * 12;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.strokeStyle = `rgba(${colors.arc}, ${colors.base * 0.28})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(width * 0.82, height * 0.18, width * 0.28, height * 0.16, -0.5, 0.2, Math.PI * 1.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(width * 0.12, height * 0.78, width * 0.22, height * 0.18, 0.7, 0.1, Math.PI * 1.05);
      ctx.stroke();
      ctx.restore();

      for (const star of stars) {
        if (!reduce) {
          star.a += star.twinkle;
          if (star.a > 1 || star.a < 0.15) star.twinkle *= -1;
          star.y += star.drift;
          if (star.y > height + 4) {
            star.y = -4;
            star.x = Math.random() * width;
          }
        }
        const rgb = star.hue > 0.86 ? colors.accent : star.hue > 0.74 ? colors.moss : colors.star;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb}, ${Math.max(0.12, star.a) * colors.base})`;
        ctx.arc(star.x + ox * 0.35, star.y + oy * 0.35, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduce && time - lastShot > 2800 + Math.random() * 2400) {
        lastShot = time;
        shots.push({
          x: Math.random() * width * 0.7,
          y: Math.random() * height * 0.35,
          vx: 6 + Math.random() * 4,
          vy: 2.2 + Math.random() * 1.6,
          life: 1,
        });
      }

      shots = shots.filter((shot) => shot.life > 0);
      for (const shot of shots) {
        shot.x += shot.vx;
        shot.y += shot.vy;
        shot.life -= 0.018;
        ctx.strokeStyle = `rgba(${colors.accent}, ${Math.max(0, shot.life) * 0.7})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shot.x, shot.y);
        ctx.lineTo(shot.x - shot.vx * 8, shot.y - shot.vy * 8);
        ctx.stroke();
      }

      if (!reduce) frame = window.requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX / Math.max(width, 1);
      pointer.y = event.clientY / Math.max(height, 1);
    };

    const onTheme = () => {
      colors = themeColors();
      if (reduce) draw(0);
    };

    resize();
    draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    window.visualViewport?.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("scroll", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    const observer = new MutationObserver(onTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("scroll", resize);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
