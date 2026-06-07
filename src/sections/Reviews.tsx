"use client";

import { site } from "@/config/site";
import { StarIcon } from "@/components/Icons";
import { Aurora } from "@/components/Aurora";
import type { Testimonial } from "@/config/site";

/**
 * Reviews: a 4.9★ headline above two seamless, opposite-direction marquee rows
 * of testimonials (depth + motion), each pausing on hover. Reduced motion wraps
 * the cards into a static grid (handled in globals.css).
 */
export function Reviews() {
  const { rating, testimonials } = site;
  const mid = Math.ceil(testimonials.length / 2);
  const rowA = [...testimonials.slice(0, mid), ...testimonials.slice(0, mid)];
  const rowB = [...testimonials.slice(mid), ...testimonials.slice(mid)];

  return (
    <section id="reviews" className="relative overflow-hidden bg-storm-950 py-24 sm:py-32">
      <Aurora tone="cool" className="opacity-60" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-1 text-sun-300">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} className="h-6 w-6" filled={i < Math.round(rating.value)} />
            ))}
          </div>
          <h2 className="mt-4 font-display text-display-md font-bold">
            <span className="bg-gradient-to-r from-sun-200 via-sun-400 to-ember bg-clip-text text-transparent">
              {rating.value.toFixed(1)}★
            </span>{" "}
            <span className="text-white">from {rating.count}+ homeowners</span>
          </h2>
          <p className="mt-3 max-w-xl text-iron-300">
            DFW families trust Ironclad to protect what matters most. Here&apos;s
            what they have to say.
          </p>
        </div>
      </div>

      <div className="relative mt-14 [perspective:1400px]">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-storm-950 to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-storm-950 to-transparent sm:w-40" />

        <div className="space-y-5 [transform:rotateX(14deg)_scale(0.96)] sm:[transform:rotateX(18deg)_scale(0.94)]">
          <div className="marquee-track flex w-max gap-5 px-5">
            {rowA.map((t, i) => (
              <ReviewCard key={`a-${i}`} t={t} />
            ))}
          </div>
          <div className="marquee-track flex w-max gap-5 px-5" style={{ animationDirection: "reverse", animationDuration: "52s" }}>
            {rowB.map((t, i) => (
              <ReviewCard key={`b-${i}`} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex w-[320px] flex-none flex-col rounded-2xl border border-white/10 bg-iron-900/80 p-6 backdrop-blur transition-colors hover:border-sun-400/30 sm:w-[380px]">
      <div className="flex items-center gap-1 text-sun-300">
        {Array.from({ length: 5 }).map((_, i) => (
          <StarIcon key={i} className="h-4 w-4" filled={i < t.rating} />
        ))}
      </div>
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-iron-200">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun-400/15 text-sm font-bold text-sun-300">
          {t.name[0]}
        </span>
        <span>
          <span className="block text-sm font-semibold text-white">{t.name}</span>
          <span className="block text-xs text-iron-400">{t.city}</span>
        </span>
      </figcaption>
    </figure>
  );
}
