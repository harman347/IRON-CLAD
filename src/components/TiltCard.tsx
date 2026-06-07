"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max tilt in degrees. */
  max?: number;
  /** Show a cursor-following spotlight glow. */
  spotlight?: boolean;
  glow?: string;
  // Allow data-* attributes (e.g. data-reveal-item) to pass through.
  [dataAttr: `data-${string}`]: unknown;
}

/**
 * Wraps content in a 3D card that tilts toward the cursor and tracks a soft
 * spotlight glow. Desktop/fine-pointer only — touch devices get a plain card
 * (no tilt), and reduced motion is respected via CSS transition removal.
 */
export function TiltCard({
  children,
  className,
  max = 9,
  spotlight = true,
  glow = "rgba(255,193,83,0.18)",
  style,
  ...rest
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number>(0);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
      el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={cn("tilt-card group/tilt", className)}
      style={
        {
          transform:
            "perspective(900px) rotateX(var(--rx,0)) rotateY(var(--ry,0))",
          transformStyle: "preserve-3d",
          transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1)",
          "--glow": glow,
          ...style,
        } as React.CSSProperties
      }
    >
      {spotlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
          style={{
            background:
              "radial-gradient(420px circle at var(--mx,50%) var(--my,50%), var(--glow), transparent 60%)",
          }}
        />
      )}
      {children}
    </div>
  );
}
