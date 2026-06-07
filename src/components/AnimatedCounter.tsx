"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  decimals?: number;
  /** Optional external trigger element selector to start the count. */
  start?: boolean;
}

/**
 * Counts up to `value` when scrolled into view (or when `start` flips true).
 * Reduced motion shows the final number immediately.
 */
export function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
  start,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // SSR-safe initial value (always "0") so server and client markup match;
  // reduced-motion / count-up updates happen after mount in the effect below.
  const [display, setDisplay] = useState((0).toFixed(decimals));
  const hasRun = useRef(false);

  const runCount = () => {
    if (hasRun.current) return;
    hasRun.current = true;
    const obj = { n: 0 };
    gsap.to(obj, {
      n: value,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => setDisplay(obj.n.toFixed(decimals)),
    });
  };

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value.toFixed(decimals));
      return;
    }
    // Controlled mode: parent flips `start` (used inside the pinned storm scrub).
    if (typeof start === "boolean") {
      if (start) runCount();
      return;
    }
    // Self-triggered mode.
    const el = ref.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: runCount,
    });
    return () => st.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, value, decimals]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
