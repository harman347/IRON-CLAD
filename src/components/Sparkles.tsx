"use client";

import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Lightweight canvas sparkle field — drifting warm embers/dust motes used to
 * add premium atmosphere to the sun-lit CTA. Capped, DPR-aware, paused under
 * reduced motion.
 */
export function Sparkles({
  className,
  color = "255, 221, 150",
  density = 0.00012,
}: {
  className?: string;
  color?: string;
  density?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let parts: Array<{ x: number; y: number; r: number; vy: number; vx: number; a: number; tw: number }> = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(160, Math.max(30, Math.floor(w * h * density)));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.8,
        vy: -(4 + Math.random() * 14),
        vx: (Math.random() - 0.5) * 6,
        a: Math.random(),
        tw: 0.5 + Math.random() * 1.5,
      }));
    };

    let last = 0;
    const render = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.a += p.tw * dt;
        if (p.y < -5) {
          p.y = h + 5;
          p.x = Math.random() * w;
        }
        const alpha = 0.25 + Math.abs(Math.sin(p.a)) * 0.6;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [color, density]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}
