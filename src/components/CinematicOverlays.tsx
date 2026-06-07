"use client";

import { useEffect, useRef } from "react";

/**
 * Global cinematic layers, fixed above the page (pointer-events-none):
 *  - a scroll-progress bar (warm gradient) at the very top
 *  - a cold→warm color-grade wash whose opacity tracks scroll depth
 *  - a static film-grain + vignette for a graded, filmic feel
 *
 * All driven by a single throttled scroll listener.
 */
export function CinematicOverlays() {
  const barRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const grade = gradeRef.current;
    if (!bar || !grade) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${p})`;
      // Warm wash ramps in over the back half of the page.
      grade.style.opacity = String(Math.max(0, (p - 0.35) / 0.65) * 0.5);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      {/* scroll progress bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[3px]">
        <div
          ref={barRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-sun-300 via-sun-400 to-ember"
        />
      </div>

      {/* cold→warm color grade wash */}
      <div
        ref={gradeRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] opacity-0 mix-blend-soft-light"
        style={{
          background:
            "radial-gradient(120% 80% at 70% 15%, rgba(255,190,90,0.9), rgba(255,140,40,0.25) 45%, rgba(10,12,20,0) 75%)",
        }}
      />

      {/* film grain — static (no per-frame repaint) for a smooth, light feel */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[110] opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "160px 160px",
        }}
      />

      {/* vignette */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[105]"
        style={{
          background:
            "radial-gradient(120% 120% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </>
  );
}
