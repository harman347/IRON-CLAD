"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

import { cn } from "@/lib/utils";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Reusable section heading with a line-mask reveal (SplitType lines that
 * rise from behind a clip). Falls back to static text under reduced motion.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = titleRef.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const split = new SplitType(el, { types: "lines", lineClass: "split-line" });

    const ctx = gsap.context(() => {
      gsap.from(".split-line", {
        yPercent: 120,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    }, el);

    return () => {
      ctx.revert();
      split.revert();
    };
  }, [title]);

  const isCenter = align === "center";

  return (
    <div
      className={cn(
        "max-w-2xl",
        isCenter && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "mb-4 inline-block text-xs font-semibold uppercase tracking-[0.25em]",
            tone === "light" ? "text-sun-300" : "text-sun-600"
          )}
        >
          {eyebrow}
        </span>
      )}
      <h2
        ref={titleRef}
        className={cn(
          "font-display text-display-md font-semibold leading-tight overflow-hidden",
          tone === "light" ? "text-white" : "text-iron-950"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 text-base leading-relaxed sm:text-lg",
            tone === "light" ? "text-iron-300" : "text-iron-600"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
