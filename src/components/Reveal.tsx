"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { cn } from "@/lib/utils";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger children that have the data-reveal-item attribute. */
  stagger?: boolean;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "ul" | "li" | "header";
}

/**
 * Weighted fade-up on scroll. Honors reduced motion by rendering content
 * fully visible with no animation.
 */
export function Reveal({
  children,
  className,
  stagger = false,
  delay = 0,
  y = 28,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      gsap.set(el, { autoAlpha: 1 });
      gsap.set(el.querySelectorAll("[data-reveal-item]"), { autoAlpha: 1, y: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const targets = stagger
        ? el.querySelectorAll("[data-reveal-item]")
        : [el];

      // fromTo (not from): elements carry an inline opacity:0 for anti-FOUC,
      // so we must animate explicitly to a visible end state.
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          delay,
          ease: "power3.out",
          stagger: stagger ? 0.12 : 0,
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [stagger, delay, y]);

  const Tag = as;
  return (
    <Tag ref={ref as never} className={cn(className)} style={{ opacity: stagger ? 1 : undefined }}>
      {children}
    </Tag>
  );
}
