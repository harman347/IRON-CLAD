"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { site } from "@/config/site";
import {
  WeatherCanvas,
  type WeatherCanvasHandle,
  type WeatherState,
} from "@/components/WeatherCanvas";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { soundEngine } from "@/lib/audio";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const PHASES = [
  "The storm rolls in.",
  "Hail hammers down.",
  "Your roof holds.",
  "Clear skies. Covered for good.",
];

/** Scroll positions (in timeline seconds) where lightning should strike. */
const STRIKES = [0.95, 1.7, 2.45];

/**
 * The signature pinned + scrubbed sequence. Rain intensifies, hail strikes and
 * deflects off a rising roof, LIGHTNING cracks the sky (white flash + screen
 * shake + thunder), the clouds part, warm sun floods in, and the camera flies
 * up onto the finished roof. Stat count-ups fire at the calm.
 * Reduced motion shows the final calm frame + stats with no scrub.
 */
export function StormScroll() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const povRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<WeatherCanvasHandle>(null);
  const phaseRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [calm, setCalm] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const handle = canvasRef.current;
    if (!section || !handle) return;

    if (prefersReducedMotion()) {
      handle.set({ rain: 0, hail: 0, roof: 1, sun: 1, darkness: 0 });
      setCalm(true);
      gsap.set(phaseRefs.current[PHASES.length - 1], { autoAlpha: 1 });
      gsap.set(section.querySelector(".storm-stats"), { autoAlpha: 1 });
      gsap.set(povRef.current, { autoAlpha: 1, rotationX: 12 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const proxy: WeatherState = {
      rain: 0.45, hail: 0, roof: 0, sun: 0, darkness: 1, wind: 0.25,
    };
    const apply = () => {
      handle.set(proxy);
      soundEngine.setRain(proxy.rain * (1 - proxy.sun));
    };

    const fireLightning = () => {
      handle.flash(1);
      soundEngine.thunder(0.9);
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { x: 0, y: 0 },
          {
            x: () => gsap.utils.random(-12, 12),
            y: () => gsap.utils.random(-8, 8),
            duration: 0.05,
            repeat: 7,
            repeatRefresh: true,
            yoyo: true,
            ease: "power1.inOut",
            onComplete: () => gsap.set(stageRef.current, { x: 0, y: 0 }),
          }
        );
      }
    };

    const ctx = gsap.context(() => {
      const struck = new Set<number>();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=320%",
          scrub: 1,
          pin: panelRef.current,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (self.progress > 0.82) setCalm(true);
            // Fire each lightning strike once, on the way down.
            const tlTime = self.progress * (tl.duration() || 1);
            if (self.direction === 1) {
              STRIKES.forEach((s, i) => {
                if (tlTime >= s && !struck.has(i)) {
                  struck.add(i);
                  fireLightning();
                }
              });
            } else {
              // allow re-fire when scrubbing back up past a strike
              STRIKES.forEach((s, i) => {
                if (tlTime < s - 0.1) struck.delete(i);
              });
            }
          },
        },
      });

      // Phase 1 — rain intensifies
      tl.to(proxy, { rain: 1, darkness: 1, wind: 0.5, onUpdate: apply }, 0);
      tl.to(phaseRefs.current[0], { autoAlpha: 1, duration: 0.4 }, 0);
      tl.to(phaseRefs.current[0], { autoAlpha: 0, duration: 0.3 }, 0.9);

      // Phase 2 — hail strikes
      tl.to(proxy, { hail: 1, onUpdate: apply }, 0.9);
      tl.to(phaseRefs.current[1], { autoAlpha: 1, duration: 0.4 }, 1.0);
      tl.to(phaseRefs.current[1], { autoAlpha: 0, duration: 0.3 }, 1.8);

      // Phase 3 — roof rises, hail deflects
      tl.to(proxy, { roof: 1, onUpdate: apply }, 1.6);
      tl.to(phaseRefs.current[2], { autoAlpha: 1, duration: 0.4 }, 1.9);
      tl.to(phaseRefs.current[2], { autoAlpha: 0, duration: 0.3 }, 2.7);

      // Phase 4 — clouds part, sun floods, palette warms
      tl.to(proxy, { hail: 0, rain: 0, duration: 1, onUpdate: apply }, 2.6);
      tl.to(proxy, { sun: 1, darkness: 0, duration: 1.2, onUpdate: apply }, 2.8);
      tl.to(phaseRefs.current[3], { autoAlpha: 1, duration: 0.5 }, 3.2);

      // Fly onto the roof — the AI new-roof plane tilts up into view.
      tl.fromTo(
        povRef.current,
        { autoAlpha: 0, rotationX: 84, yPercent: 18, transformPerspective: 900, transformOrigin: "50% 100%" },
        { autoAlpha: 1, rotationX: 12, yPercent: 0, duration: 1.4, ease: "power2.out" },
        2.7
      );

      // Stats rise at the calm
      tl.fromTo(".storm-stats", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.3);
    }, section);

    return () => {
      ctx.revert();
      soundEngine.setRain(0);
    };
  }, []);

  return (
    <section ref={sectionRef} id="storm" aria-label="How an Ironclad roof stands up to the storm" className="relative">
      <div ref={panelRef} className="relative flex h-[100svh] items-center justify-center overflow-hidden bg-storm-950">
        <div ref={stageRef} className="absolute inset-0 will-change-transform">
          <div className="absolute inset-0">
            <WeatherCanvas ref={canvasRef} skyline initial={{ rain: 0.45, darkness: 1, roof: 0, sun: 0 }} />
          </div>

          {/* Fly-onto-roof POV plane (real AI photo of the finished roof). */}
          <div
            ref={povRef}
            aria-hidden
            className="absolute inset-x-[-10%] bottom-0 h-[78%] will-change-transform"
            style={{
              opacity: 0,
              backgroundImage: "url(/images/roof-new.png)",
              backgroundSize: "cover",
              backgroundPosition: "center 30%",
              maskImage: "linear-gradient(to top, black 55%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to top, black 55%, transparent 100%)",
            }}
          />
        </div>

        {/* Phase captions */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
          {PHASES.map((text, i) => (
            <div
              key={text}
              ref={(el) => {
                phaseRefs.current[i] = el;
              }}
              className="absolute max-w-3xl text-center"
              style={{ opacity: 0 }}
            >
              <h2 className="font-display text-display-md font-bold text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.7)]">
                {text}
              </h2>
            </div>
          ))}
        </div>

        {/* Stat count-ups */}
        <div className="storm-stats pointer-events-none absolute bottom-10 left-1/2 z-10 w-full max-w-5xl -translate-x-1/2 px-5" style={{ opacity: 0 }}>
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-iron-950/45 p-5 backdrop-blur-md sm:grid-cols-4 sm:p-6">
            {site.stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-3xl font-bold text-sun-300 sm:text-4xl">
                  <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals ?? 0} start={calm} />
                </div>
                <div className="mt-1 text-xs font-medium uppercase tracking-wide text-iron-300 sm:text-sm">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
