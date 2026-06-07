"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Cinematic preloader: storm clouds fill the screen with rain streaks, the
 * Ironclad logo forms as the clouds part a sliver, then a clip-path wipe
 * reveals the hero. Minimum ~900ms; respects reduced motion with a quick fade.
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const cloudTop = useRef<HTMLDivElement>(null);
  const cloudBottom = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    document.body.style.overflow = "hidden";

    const finish = () => {
      document.body.style.overflow = "";
      setDone(true);
    };

    if (prefersReducedMotion()) {
      const t = window.setTimeout(() => {
        gsap.to(root, { autoAlpha: 0, duration: 0.4, onComplete: finish });
      }, 700);
      return () => window.clearTimeout(t);
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.fromTo(
      logoRef.current,
      { autoAlpha: 0, scale: 0.85, y: 10 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: "power3.out" },
      0.25
    )
      // clouds part a sliver
      .to(cloudTop.current, { yPercent: -16, duration: 0.8, ease: "power2.inOut" }, 0.5)
      .to(cloudBottom.current, { yPercent: 16, duration: 0.8, ease: "power2.inOut" }, 0.5)
      .to(logoRef.current, { autoAlpha: 0, y: -12, duration: 0.4, ease: "power2.in" }, 1.5)
      // clip-path wipe up into the hero
      .to(
        root,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.9,
          ease: "power4.inOut",
        },
        1.7
      );

    return () => {
      tl.kill();
      document.body.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="fixed inset-0 z-[200] overflow-hidden bg-storm-950"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      {/* drifting storm clouds */}
      <div
        ref={cloudTop}
        className="absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-storm-900 via-storm-800 to-transparent blur-2xl"
      />
      <div
        ref={cloudBottom}
        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-storm-950 via-storm-800 to-transparent blur-2xl"
      />

      {/* rain streaks */}
      <div className="pointer-events-none absolute inset-0 opacity-40">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="absolute block w-px bg-gradient-to-b from-transparent via-storm-300 to-transparent"
            style={{
              left: `${(i / 40) * 100}%`,
              top: `-20%`,
              height: `${30 + (i % 5) * 12}px`,
              animation: `loader-rain ${0.6 + (i % 4) * 0.18}s linear ${(i % 7) * 0.08}s infinite`,
            }}
          />
        ))}
      </div>

      {/* logo */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={logoRef} className="flex flex-col items-center gap-3" style={{ opacity: 0 }}>
          <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-sun-400 text-iron-950 shadow-lift-warm">
            <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11.5 12 4l9 7.5" />
              <path d="M5 10.5V20h14v-9.5" />
            </svg>
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight text-white">
            Ironclad Roofing
          </span>
          <span className="text-[11px] uppercase tracking-[0.3em] text-iron-400">
            We&apos;ve got you covered
          </span>
        </div>
      </div>

      <style>{`
        @keyframes loader-rain {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(120vh); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
