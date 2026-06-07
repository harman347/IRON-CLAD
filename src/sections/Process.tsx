"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { site } from "@/config/site";
import { SectionHeading } from "@/components/SectionHeading";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Four-step vertical timeline (Inspect → Quote → Install → Warranty) with a
 * progress line that draws as you scroll; each step fades and rises in turn.
 */
export function Process() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const line = lineRef.current;
    if (!root || !line) return;

    if (prefersReducedMotion()) {
      gsap.set(line, { scaleY: 1 });
      gsap.set(root.querySelectorAll("[data-step]"), { autoAlpha: 1, y: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top",
          scrollTrigger: {
            trigger: root,
            start: "top 65%",
            end: "bottom 80%",
            scrub: 1,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
        gsap.fromTo(
          step,
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: step, start: "top 80%" },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="process" className="relative bg-storm-950 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="A simple path to a stronger roof."
          align="center"
          description="No pressure, no runaround. Four clear steps from first knock to lifelong coverage."
          className="mx-auto"
        />

        <div ref={rootRef} className="relative mt-16">
          {/* track */}
          <div className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px bg-white/10 sm:left-1/2 sm:-translate-x-1/2" />
          {/* progress fill */}
          <div
            ref={lineRef}
            className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-gradient-to-b from-sun-300 to-sun-600 sm:left-1/2 sm:-translate-x-1/2"
            style={{ transform: "scaleY(0)" }}
          />

          <div className="space-y-10 sm:space-y-16">
            {site.process.map((step, i) => (
              <div
                key={step.step}
                data-step
                className={cnStep(i)}
                style={{ opacity: 0 }}
              >
                <div className="relative z-10 flex h-14 w-14 flex-none items-center justify-center rounded-full border border-sun-400/40 bg-storm-900 font-display text-lg font-bold text-sun-300 shadow-lift sm:mx-0">
                  {step.step}
                </div>
                <div
                  className={
                    "rounded-2xl border border-white/10 bg-iron-900/60 p-6 backdrop-blur sm:max-w-sm " +
                    (i % 2 === 1 ? "sm:text-right" : "")
                  }
                >
                  <h3 className="font-display text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-iron-300">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Alternating row layout: left on mobile, zig-zag on desktop. */
function cnStep(i: number): string {
  const base =
    "relative flex items-start gap-5 sm:items-center sm:gap-8";
  const side =
    i % 2 === 1
      ? "sm:flex-row-reverse sm:justify-start"
      : "sm:justify-start";
  const offset = "sm:w-1/2 " + (i % 2 === 1 ? "sm:ml-auto sm:pr-12" : "sm:pl-12");
  return `${base} ${side} ${offset}`;
}
