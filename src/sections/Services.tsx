"use client";

import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Aurora } from "@/components/Aurora";
import { TiltCard } from "@/components/TiltCard";
import { ServiceIcon, ArrowIcon } from "@/components/Icons";

/** Decorative gradient per card — the hover "image" reveal. */
const cardArt: Record<string, string> = {
  "roof-replacement": "from-storm-600 via-storm-700 to-storm-900",
  "storm-hail-damage-repair": "from-storm-700 via-iron-800 to-iron-950",
  "roof-inspection": "from-sun-700 via-storm-800 to-storm-900",
  "gutter-installation": "from-iron-700 via-storm-700 to-storm-900",
  "commercial-roofing": "from-storm-800 via-iron-900 to-iron-950",
  "emergency-repair": "from-ember/50 via-sun-800 to-storm-900",
};

/**
 * Bento grid of services. Each card is a 3D tilt card with a cursor-tracking
 * spotlight, a clip-path gradient "image" reveal on hover, a lifting icon, and
 * a glowing border. The section floats over an animated aurora + grid.
 */
export function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-iron-950 py-24 sm:py-32">
      <Aurora tone="warm" className="opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="What we do"
          title="Roofing done right, the first time."
          description="From full replacements to 24/7 emergency response, our GAF Master Elite® crews handle every roof across Dallas–Fort Worth with the same obsessive craft."
        />

        <Reveal stagger className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.services.map((service, i) => (
            <div
              key={service.slug}
              data-reveal-item
              className={cn("h-full", i === 0 && "lg:col-span-2")}
              style={{ opacity: 0 }}
            >
            <TiltCard
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-iron-900/80 p-6 shadow-lift backdrop-blur transition-colors duration-500 hover:border-sun-400/50"
            >
              {/* clip-path gradient reveal on hover */}
              <div
                aria-hidden
                className={cn(
                  "absolute inset-0 z-0 bg-gradient-to-br transition-[clip-path] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:[clip-path:inset(0_0_0_0)]",
                  cardArt[service.slug]
                )}
                style={{ clipPath: "inset(0 0 100% 0)", opacity: 0.6 }}
              />
              {/* moving sheen */}
              <div
                aria-hidden
                className="absolute inset-0 z-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />

              <div className="relative z-10 flex h-full flex-col" style={{ transform: "translateZ(40px)" }}>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-storm-800 text-sun-300 shadow-lift transition-all duration-500 group-hover:-translate-y-1 group-hover:rotate-[-6deg] group-hover:bg-iron-950/70 group-hover:text-sun-200">
                  <ServiceIcon name={service.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold text-white">
                  {service.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-iron-300 transition-colors group-hover:text-iron-100">
                  {service.blurb}
                </p>
                <span className="mt-5 inline-flex translate-y-1 items-center gap-2 text-sm font-semibold text-sun-300 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  Learn more
                  <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>

              {/* glowing border ring */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ boxShadow: "inset 0 0 0 1px rgba(255,193,83,0.4), 0 0 40px rgba(244,135,11,0.15)" }}
              />
            </TiltCard>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
