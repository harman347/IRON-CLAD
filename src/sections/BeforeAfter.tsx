"use client";

import Image from "next/image";
import { useState } from "react";

import { SectionHeading } from "@/components/SectionHeading";

/**
 * Interactive before/after slider using real AI-generated roof photography.
 * Drag the divider (range input) to wipe between a hail-damaged roof and a
 * freshly installed Ironclad roof.
 *
 * To use your own project photos, swap the two <Image> src values
 * (before = damaged, after = new) — the structure stays the same.
 */
export function BeforeAfter() {
  const [pos, setPos] = useState(50);

  return (
    <section id="before-after" className="relative bg-storm-950 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="The transformation"
          title="From storm-battered to bulletproof."
          align="center"
          description="Drag the slider to see what an Ironclad replacement does for a hail-damaged roof."
          className="mx-auto"
        />

        <div className="mt-14">
          <div className="relative aspect-[16/9] w-full select-none overflow-hidden rounded-3xl border border-white/10 shadow-lift">
            {/* AFTER (full background) — new roof */}
            <div className="absolute inset-0">
              <Image
                src="/images/roof-new.png"
                alt="A brand-new architectural shingle roof installed by Ironclad"
                fill
                sizes="(max-width: 768px) 100vw, 1100px"
                className="object-cover"
              />
              <span className="absolute bottom-4 right-4 z-10 rounded-full bg-iron-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sun-200 backdrop-blur">
                After — New Roof
              </span>
            </div>

            {/* BEFORE (clipped overlay) — damaged roof */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Image
                src="/images/roof-damaged-matched.png"
                alt="The same roof, storm- and hail-damaged, with missing and curling shingles"
                fill
                sizes="(max-width: 768px) 100vw, 1100px"
                className="object-cover"
              />
              <span className="absolute bottom-4 left-4 z-10 rounded-full bg-iron-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-iron-200 backdrop-blur">
                Before — Storm Damage
              </span>
            </div>

            {/* divider line + handle */}
            <div className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.5)]" style={{ left: `${pos}%` }}>
              <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-iron-950/70 backdrop-blur">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
                </svg>
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Reveal slider: drag to compare the storm-damaged roof and the new roof"
              className="ba-range absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="mt-4 text-center text-xs text-iron-500">
            Real homes drop right in — swap the two image sources in{" "}
            <code>BeforeAfter.tsx</code> for your own project photos.
          </p>
        </div>
      </div>
    </section>
  );
}
