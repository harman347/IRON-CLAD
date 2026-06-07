"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";

import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

interface MagneticButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  /** Marks the element so the custom cursor can grow over it. */
  cursorLabel?: string;
  ariaLabel?: string;
}

/**
 * A button/link that subtly pulls toward the cursor (magnetic effect).
 * Falls back to a plain button when reduced motion is requested.
 */
export function MagneticButton({
  href,
  children,
  variant = "primary",
  className,
  cursorLabel,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    gsap.to(el, { x: x * 0.3, y: y * 0.4, duration: 0.6, ease: "power3.out" });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
  };

  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent will-change-transform";
  const variants = {
    primary:
      "bg-sun-400 text-iron-950 hover:bg-sun-300 focus-visible:ring-sun-300 shadow-lift-warm",
    secondary:
      "border border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white/10 focus-visible:ring-white/60",
  };

  const isHash = href.startsWith("#") || href.startsWith("/#");
  const sharedProps = {
    ref,
    className: cn(base, variants[variant], className),
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    "data-cursor": cursorLabel ? "grow" : undefined,
    "data-cursor-label": cursorLabel,
    "aria-label": ariaLabel,
  };

  if (isHash) {
    return (
      <a href={href} {...sharedProps}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} {...sharedProps}>
      {children}
    </Link>
  );
}
