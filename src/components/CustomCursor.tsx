"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Soft ring cursor for desktop pointer devices. Grows and shows a label
 * (e.g. "Free Inspection") over elements marked with data-cursor="grow".
 * Never intercepts clicks (pointer-events: none) and is hidden on touch.
 */
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Touch / coarse pointers and reduced motion get no custom cursor.
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !label) return;

    document.body.classList.add("has-custom-cursor");

    const xTo = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });
    const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });

    let visible = false;

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);
      if (!visible) {
        visible = true;
        gsap.to([ring, dot], { autoAlpha: 1, duration: 0.3 });
      }

      const target = (e.target as HTMLElement)?.closest<HTMLElement>(
        "[data-cursor='grow'], a, button"
      );
      const grow = target?.getAttribute("data-cursor") === "grow";
      const labelText = target?.getAttribute("data-cursor-label") || "";

      if (grow && labelText) {
        label.textContent = labelText;
        gsap.to(ring, { scale: 3.4, backgroundColor: "rgba(244,135,11,0.18)", borderColor: "rgba(255,193,83,0.9)", duration: 0.35 });
        gsap.to(label, { autoAlpha: 1, duration: 0.3 });
      } else if (target) {
        gsap.to(ring, { scale: 1.8, backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.7)", duration: 0.35 });
        gsap.to(label, { autoAlpha: 0, duration: 0.2 });
      } else {
        gsap.to(ring, { scale: 1, backgroundColor: "rgba(255,255,255,0)", borderColor: "rgba(255,255,255,0.45)", duration: 0.35 });
        gsap.to(label, { autoAlpha: 0, duration: 0.2 });
      }
    };

    const onLeave = () => {
      visible = false;
      gsap.to([ring, dot], { autoAlpha: 0, duration: 0.3 });
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/45"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <span
          ref={labelRef}
          className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-wider text-sun-100"
          style={{ opacity: 0, visibility: "hidden", transform: "scale(0.32)" }}
        >
          Free Inspection
        </span>
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun-300"
        style={{ opacity: 0, visibility: "hidden" }}
      />
    </div>
  );
}
