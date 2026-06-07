"use client";

import { site } from "@/config/site";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Aurora } from "@/components/Aurora";

/**
 * Service-area section styled as a live coverage radar: a rotating sweep beam,
 * pulsing range rings, an orbiting "storm" blip, and the central HQ pin over a
 * stylized map. Cities stagger in as interactive chips.
 */
export function ServiceArea() {
  return (
    <section id="service-area" className="relative overflow-hidden bg-iron-950 py-24 sm:py-32">
      <Aurora tone="warm" className="opacity-30" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Service area"
            title={site.serviceArea.headline}
            description="Locally owned and on call across the Metroplex. If a storm rolled through your neighborhood, we can be on your roof tomorrow."
          />

          <Reveal stagger className="mt-8 flex flex-wrap gap-3">
            {site.serviceArea.cities.map((city) => (
              <span
                key={city}
                data-reveal-item
                className="group cursor-default rounded-full border border-white/10 bg-iron-900 px-4 py-2 text-sm font-medium text-iron-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-sun-400/50 hover:bg-sun-400/10 hover:text-white"
                style={{ opacity: 0 }}
              >
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sun-400 transition-transform group-hover:scale-150" />
                {city}, TX
              </span>
            ))}
          </Reveal>

          <p className="mt-8 text-sm text-iron-400">
            Don&apos;t see your town? Call{" "}
            <a href={site.contact.phoneHref} className="font-semibold text-sun-300 hover:underline">
              {site.contact.phone}
            </a>{" "}
            — we likely cover it.
          </p>
        </div>

        {/* Live coverage radar */}
        <div className="relative mx-auto aspect-square w-full max-w-md [perspective:1000px]">
          <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/10 bg-storm-900/60 shadow-lift [transform:rotateX(8deg)]">
            {/* map grid + roads */}
            <svg aria-hidden className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 100 100">
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={i} stroke="rgba(138,160,204,0.25)" strokeWidth={0.3}>
                  <line x1={i * 10} y1={0} x2={i * 10} y2={100} />
                  <line x1={0} y1={i * 10} x2={100} y2={i * 10} />
                </g>
              ))}
              <path d="M8 72 Q 35 40 55 55 T 94 28" fill="none" stroke="rgba(244,135,11,0.45)" strokeWidth={0.8} />
              <path d="M0 40 Q 30 55 50 45 T 100 60" fill="none" stroke="rgba(244,135,11,0.25)" strokeWidth={0.6} />
            </svg>

            {/* range rings */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              {[160, 280, 400].map((s) => (
                <span
                  key={s}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sun-400/20"
                  style={{ width: s, height: s }}
                />
              ))}
            </div>

            {/* rotating sweep beam */}
            <div
              aria-hidden
              className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full motion-safe:animate-[spin_6s_linear_infinite]"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(255,193,83,0.35), rgba(255,193,83,0.05) 40deg, transparent 90deg, transparent 360deg)",
                maskImage: "radial-gradient(circle, black 60%, transparent 70%)",
                WebkitMaskImage: "radial-gradient(circle, black 60%, transparent 70%)",
              }}
            />

            {/* expanding pulse */}
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sun-400/40 motion-safe:animate-pulse-ring"
                style={{ animationDelay: `${i}s` }}
              />
            ))}

            {/* orbiting storm blip */}
            <div className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[spin_9s_linear_infinite]">
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-storm-300 shadow-[0_0_12px_rgba(138,160,204,0.9)]" />
            </div>

            {/* HQ pin */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-sun-400 shadow-lift-warm">
                <span className="h-2 w-2 rounded-full bg-iron-950" />
              </span>
            </div>

            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-iron-950/70 px-3 py-1 text-xs font-semibold text-sun-200 backdrop-blur">
              Dallas–Fort Worth Metroplex
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
