"use client";

import { useEffect, useState } from "react";

import { soundEngine } from "@/lib/audio";
import { cn } from "@/lib/utils";

/**
 * Nav sound toggle. Off by default (browsers block autoplay). When enabled it
 * turns on the procedural rain ambiance; the storm scroll adds thunder.
 */
export function SoundToggle({ className }: { className?: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => () => soundEngine.disable(), []);

  const toggle = () => {
    setOn((prev) => {
      const next = !prev;
      if (next) soundEngine.enable();
      else soundEngine.disable();
      return next;
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Mute storm sound" : "Enable storm sound"}
      title={on ? "Mute storm sound" : "Enable storm sound"}
      className={cn(
        "group relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun-300",
        on
          ? "border-sun-400/60 bg-sun-400/15 text-sun-300"
          : "border-white/15 text-iron-300 hover:text-white",
        className
      )}
    >
      {on ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H3v6h3l5 4z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H3v6h3l5 4z" />
          <path d="m22 9-6 6M16 9l6 6" />
        </svg>
      )}
      {/* live ring when on */}
      {on && (
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-sun-400/20" />
      )}
    </button>
  );
}
