"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

import { site } from "@/config/site";
import {
  WeatherCanvas,
  type WeatherCanvasHandle,
} from "@/components/WeatherCanvas";
import { MagneticButton } from "@/components/MagneticButton";
import { PhoneIcon } from "@/components/Icons";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { isLitePerf } from "@/lib/perf";

/**
 * Full-viewport hero. A real AI-generated storm photo forms the base; a live,
 * cursor-reactive canvas storm (rain + drifting clouds + ambient lightning)
 * blends on top. The whole scene tilts in 3D toward the cursor for depth,
 * while the headline reveals character-by-character.
 */
export function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<WeatherCanvasHandle>(null);
  // Only mount the extra live-storm canvas layer on capable devices.
  const [allowCanvas, setAllowCanvas] = useState(false);

  useEffect(() => {
    setAllowCanvas(!isLitePerf() && !prefersReducedMotion());
  }, []);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const headline = headlineRef.current;
    if (!root || !headline) return;

    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll("[data-hero]"), { autoAlpha: 1, y: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const split = new SplitType(headline, { types: "words,chars" });
    let onMove: ((e: MouseEvent) => void) | null = null;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 1.6 });
      tl.from(headline.querySelectorAll(".char"), {
        yPercent: 120,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.03,
      })
        .fromTo("[data-hero='badge']", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power2.out" }, 0.2)
        .fromTo("[data-hero='sub']", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out" }, "-=0.5")
        .fromTo("[data-hero='cta']", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.12 }, "-=0.5")
        .fromTo("[data-hero='trust']", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, "-=0.4")
        .fromTo("[data-hero='scroll']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, "-=0.3");

      // Scroll-driven camera push: the storm scene zooms in and drifts up while
      // the content lifts and fades — adds real parallax depth out of the hero.
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: true,
        animation: gsap
          .timeline()
          .to(sceneRef.current, { scale: 1.35, yPercent: 12, ease: "none" }, 0)
          .to(contentRef.current, { yPercent: -22, autoAlpha: 0.2, ease: "none" }, 0),
      });

      // 3D parallax tilt toward the cursor (desktop, fine pointer, capable device).
      const fine = window.matchMedia("(pointer: fine)").matches;
      if (fine && !isLitePerf() && sceneRef.current && contentRef.current) {
        const rotX = gsap.quickTo(sceneRef.current, "rotationX", { duration: 0.8, ease: "power3.out" });
        const rotY = gsap.quickTo(sceneRef.current, "rotationY", { duration: 0.8, ease: "power3.out" });
        const cx = gsap.quickTo(contentRef.current, "x", { duration: 1, ease: "power3.out" });
        const cy = gsap.quickTo(contentRef.current, "y", { duration: 1, ease: "power3.out" });
        onMove = (e: MouseEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          rotY(nx * 6);
          rotX(-ny * 6);
          cx(nx * -26);
          cy(ny * -16);
        };
        window.addEventListener("mousemove", onMove);
      }
    }, root);

    // Ambient hero lightning every 6–11s.
    let flashTimer: number;
    const scheduleFlash = () => {
      flashTimer = window.setTimeout(() => {
        canvasRef.current?.flash(0.5);
        scheduleFlash();
      }, 6000 + Math.random() * 5000);
    };
    if (!prefersReducedMotion() && !isLitePerf()) scheduleFlash();

    return () => {
      ctx.revert();
      split.revert();
      window.clearTimeout(flashTimer);
      if (onMove) window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      {/* Parallax 3D scene: AI photo + live canvas */}
      <div
        ref={sceneRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        <Image
          src="/images/hero-storm.png"
          alt="Dramatic storm supercell rolling over a Dallas–Fort Worth neighborhood"
          fill
          priority
          sizes="100vw"
          className="scale-110 object-cover"
        />
        {/* Live storm canvas on top — capable devices only (desktop/tablet). */}
        {allowCanvas && (
          <div className="absolute inset-0 hidden opacity-70 mix-blend-screen sm:block">
            <WeatherCanvas
              ref={canvasRef}
              auto
              interactive
              skyline={false}
              initial={{ darkness: 0.9, rain: 0.05 }}
            />
          </div>
        )}
      </div>

      {/* readability overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-storm-950/90 via-storm-950/55 to-storm-950/20" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-storm-950 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-storm-950/70 to-transparent" />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-32 will-change-transform sm:px-8"
      >
        <div className="max-w-3xl">
          <span
            data-hero="badge"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-iron-200 backdrop-blur"
            style={{ opacity: 0 }}
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sun-400" />
            {site.license.statement} • {site.location.city}, {site.location.region}
          </span>

          <h1 ref={headlineRef} className="font-display text-display-xl font-extrabold text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
            {site.tagline}
          </h1>

          <p
            data-hero="sub"
            className="mt-6 max-w-xl text-lg leading-relaxed text-iron-100 sm:text-xl"
            style={{ opacity: 0 }}
          >
            Hail, wind, and Texas storms are no match for a roof built right.
            Ironclad delivers GAF Master Elite® roof replacements and fast
            storm-damage repairs across Dallas–Fort Worth — backed by a 25-year
            workmanship warranty.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <span data-hero="cta" style={{ opacity: 0 }}>
              <MagneticButton href="/#quote" cursorLabel="Free Inspection" ariaLabel="Get a free inspection">
                Get a Free Inspection
              </MagneticButton>
            </span>
            <span data-hero="cta" style={{ opacity: 0 }}>
              <MagneticButton href={site.contact.phoneHref} variant="secondary" ariaLabel={`Call ${site.contact.phone}`}>
                <PhoneIcon className="h-4 w-4" />
                Call {site.contact.phone}
              </MagneticButton>
            </span>
          </div>

          <ul data-hero="trust" className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-sm text-iron-200" style={{ opacity: 0 }}>
            {site.trustStrip.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-sun-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m20 6-11 11-5-5" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-hero="scroll" className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-iron-300" style={{ opacity: 0 }}>
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll into the storm</span>
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/25 pt-1.5">
          <span className="h-2 w-1 animate-bounce rounded-full bg-sun-400" />
        </span>
      </div>
    </section>
  );
}
